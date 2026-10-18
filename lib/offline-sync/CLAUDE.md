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
