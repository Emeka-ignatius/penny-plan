# offline-sync - CLAUDE.md
STRICT: yes

> Status: not yet implemented (M3).

**STRICT module.** Do not change public interfaces, security behaviour or data handling without stating the change and the reason in the plan or PR description.

## Purpose
Owns the local store (IndexedDB) and the **outbox** that carries entries created offline to the API. A user must be able to log 20 entries in airplane mode, reconnect, and see all 20 on another device with no duplicates.

## Rules (must)
- Every entry is created with a **client-generated UUID** and written locally **before** any network call.
- Writes go through the outbox; the outbox is persisted in IndexedDB and **survives reload, crash and force-quit**.
- Sync via `POST /v1/entries/sync` (batch upsert). Retries use backoff and are safe to repeat because the server de-duplicates by client UUID and dedupe hash.
- Conflicts are **last write wins** on edits.
- Money is integer kobo.
- A failed sync keeps the item in the outbox with its error; it is retried, never silently skipped.

## Debts (Nov 7 2026): what changed in this module, and why
Debts (docs/v2/SPEC_DEBTS.md) must work with no signal, so this module now also holds them. **Public interface changes, stated per the STRICT rule:**
- **IndexedDB version 2, additive only:** new stores `debts`, `debtIncreases`, `debtOutbox`, and an index on `entries.debtId`. Every version 1 row (entries, outbox items, meta) is carried forward untouched; `migration.test.ts` builds a real version 1 database with unsent and refused items and proves it.
- **A second queue, `debtOutbox`,** with the same rules as the entry outbox: an item leaves only after the server acknowledges it, a refused item stays with its error, nothing is dropped on error, schema change or logout. `hasUnsynced`, `unsyncedCount`, `outboxCounts` and `clearLocalData` cover both queues, so signing out or switching person can never discard unsent debt work.
- **`syncOutbox(db, sendEntries, sendDebts?)` flushes debts FIRST,** inside the same lock. A repayment is an entry that points at a debt, so the debt must reach the server first. If the debts cannot be sent (offline, expired sign-in, busy, refused call) NO entries are sent that run: nothing is lost and the order stays right. Callers that pass no debt sender behave exactly as before.
- **A repayment is an ordinary entry** with a `debtId` (`LocalEntry.debtId`, optional so version 1 rows stay valid). It goes through the entry outbox and `POST /v1/entries/sync`; there is no payment queue. The debt repayment category is applied locally too, mirroring the server.
- **`mergeServerDebts` fills a new phone** from `GET /v1/debts` and never overwrites unsent or newer local work. A debt the server no longer lists is treated as deleted elsewhere ONLY if it was already safely sent before the list was requested (`snapshotSynced`), so a debt sent while the list was on its way is never wrongly removed.
- **Two modules on purpose:** `debts-server.ts` (the server's copy turned into the phone's shape, and the merge) is all the sync needs on every screen; `debts.ts` (the operations and reading the debt screens use) is only loaded by those screens, so it stays out of the shared bundle. Do not import `debts.ts` from the sync path.
- **Everything a debt screen shows is worked out on the phone** by `lib/debts/debt-math.ts`, a mirror of the API's file, tested against the byte-identical `test/fixtures/debt-math.v1.json` (checksum-verified). Never store "remaining" or "status".

## A different account on the same phone (Nov 16 2026): what changed, and why
**Public behaviour change, stated per the STRICT rule.** Before: a different account signing in hit a screen ("Someone else used this phone") whose only ways forward were sign out or clear everything, so a person with many entries (or a stuck refused one) could not get in without deleting. Now `switchOwner(db, userId)` (owner.ts) runs on that mismatch, with no question:
- what the other person had already sent is dropped from this phone (it is on the server and refills on their next sign-in);
- what they had NOT sent, waiting or refused, in either outbox, is copied first to a store of its own, `pennyplan-parked-<their id>`, and only then is the main store cleared. It is never sent from the new account and never mixes with the new person's diary;
- if the signing-in person parked work earlier, it is copied back, and the parked copy is deleted only after that copy succeeded.
Every step is safe to stop halfway (copy out, clear, copy in, delete). The "never drop an unsynced entry" rule still holds: unsent work is moved, not deleted. The old screen stays only as a fallback if the switch itself throws (storage error). `clearLocalData` is unchanged and is still only for that fallback.

## Catching up (Nov 28 2026): what changed, and why
Entries logged on WhatsApp could be missing from the phone for good: the phone only asked for the 50 newest **by the day the money moved**, so a receipt dated earlier was never among them, and "load older" only looks before the oldest entry the phone holds. **Data handling change, stated per the STRICT rule:** `pull.ts` now asks `GET /v1/entries/changes` for everything added, edited or deleted since the last time, and merges it with the same rules as before (`mergeServerEntries`: unsent and newer local work wins). Deletions made elsewhere now reach the phone too. One new `meta` row, `entriesPulledUntil` (no schema change); it is cleared, parked and restored with the rest of the diary. The first pull after this release brings the whole diary, which is what recovers entries already missing.

## Business entries (Dec 8 2026): what changed, and why
Business mode, web slice W1 (`docs/business_v1/WEB_FOLLOW_UP.md`). **Stored format and data handling change, stated per the STRICT rule:** an entry may carry `businessKind` (SALE, COST, CAPITAL_IN, OWNER_DRAW) and, for a COST only, `businessCategory`. Why: business money must stay out of every personal screen, and a business entry logged with no signal must still reach the server with its kind.
- **IndexedDB version 3 only ADDS an index** (`businessKind` on `entries`). The two fields need no migration (IndexedDB stores whatever an object has); every version 2 row is carried forward untouched, and a row with no `businessKind` is a personal entry. An IndexedDB index leaves out rows with no value, so the index finds business entries only; "personal" is `!businessKind`, filtered in memory like `deleted` and `synced`. `migration.test.ts` opens a real version 2 database (entries, debts, both outboxes, settings) and checks everything is carried forward and still sends.
- **The payload always carries both fields** (null for personal). The server replaces the whole entry on a sync, so leaving them out would turn a business entry personal. An item queued before this version has no fields and is sent exactly as written; the API reads that as personal.
- **The same rules as the server, checked before queueing** (`business-fields.ts`, mirror of the API's file): the kind decides money in or out, a COST needs a category, nothing else has one; a business entry has no personal category and no debt. On edit a new kind alone brings its type; `businessKind: null` moves it back to personal; leaving COST clears the category.
- **Pull compares the business fields** (`hydrate.ts`), so an entry the server saved as personal (a person with no business) stops looking like a business one.
- **The withdrawal twin.** The API keeps a personal INCOME entry beside every live OWNER_DRAW, in the category `cat_from_my_business`, with id `pairedEntryId(withdrawal id)`. **The phone does not make the twin itself:** it appears on the next pull, and until then only the withdrawal exists (a business entry, so no personal screen counts it). Why: a second copy made here would have to follow every edit, deletion and kind change of the withdrawal offline, and would be wrong for a person whose business the server does not know; the server is the one place that decides. The twin is read-only here too: `editEntry` and `removeEntry` refuse it, so nothing the API would refuse is ever queued.
- Tests: `business.test.ts`, `migration.test.ts`. Proven by breaking each (payload without the fields, pull ignoring them, twin guard removed): each made tests fail.

## The business the phone remembers (Dec 9 2026): what changed, and why
Business mode, web slice W4. **Data handling change, stated per the STRICT rule:** one new `meta` row, `business` (`saved-business.ts`: the business's name, start day, opening cash and whether it is turned off), written whenever the server answers `GET /v1/business`. Why: with no signal the business screens could not tell an owner from anyone else and would have to hide themselves. No schema change. It is written only for the person the phone belongs to (`bindOwner` check, like `saveProfile`), and it is cleared by `clearLocalData` and by `switchOwner`, so a different person on the same phone never sees it, even offline. The server's answer always wins over it. Tests: `saved-business.test.ts`.

## What the business sells, remembered too (Dec 29 2026): what changed, and why
**Data handling change, stated per the STRICT rule:** the `business` meta row (`saved-business.ts`) may also carry `sells` (FOOD, FASHION, BEAUTY, PHONES_GADGETS, PROVISIONS, SERVICES, OTHER), the answer to "What you sell". Why: the business Add sheet suggests what was sold from it, and must do so with no signal from a cold start. No schema change and no migration: the field is optional, a row written before it (or with a value the phone does not know) reads as "not said", exactly as before. It is the person's own detail, so the existing owner check, `clearLocalData` and `switchOwner` rules cover it. Tests: `saved-business.test.ts`.

## Never
- **Never drop an unsynced entry.** Not on error, not on schema change, not on logout.
- Never clear the outbox or local store without confirming everything in it has been acknowledged by the server.
- Never change the outbox record format without a versioned migration that carries existing records forward.
- Never assume connectivity; `navigator.onLine` is a hint, not a guarantee.

## Interfaces
Local store and outbox API used by feature code; the sync worker. Consumes `POST /v1/entries/sync` through `lib/api`.

## Data
IndexedDB: entries, outbox (with version field), sync state. Retention: outbox items removed only after server acknowledgement.

## Testing
20 entries offline, reconnect, all 20 present exactly once; outbox survives reload and force-quit; retry after partial failure creates no duplicates; migration of an old-format outbox loses nothing.

## Related
Root `CLAUDE.md`; `lib/api/CLAUDE.md`; PRD F3; API `src/modules/ledger/CLAUDE.md`.
