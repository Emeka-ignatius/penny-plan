# Business Mode v1: implementation plan

> Dec 6 2026. Builds `SPEC_BUSINESS.md` (draft 2) in this folder. Seven API slices, then six web slices, one pull request each.
> The API ships first. Business mode stays switched off on the server until the web's slice W2 is live.

## 0. Before starting

**The security test.** A security tester is testing the backend now. Both repos are on the branch `security-patches`.
- Build business mode on a new branch, `feat/business-v1`, taken from `security-patches` (or from `dev` once those patches are merged), so the security fixes are included and nothing has to be merged twice.
- Do not deploy the backend while the test is running: the tester would be testing a moving target. Merging and deploying wait until the test ends.
- The first migration (slice A1) changes the live database only when it is deployed. Nothing runs against Neon before then.
- Once business mode is on the test server, the tester gets the list of new endpoints (spec section 13) for a second pass.

**Owner decisions (spec section 15), answered Dec 7 2026:** a withdrawal is also personal income (slice A3b); business entries count for streaks; business mode on WhatsApp ends at local midnight; old "Business stock / Business sales" entries are offered to move in a later slice, never automatically.

**STRICT modules this touches.** Each PR that changes them says what changed and why, as their rules require:
API `prisma`, `ledger`, `whatsapp`, and the new `business` module (which will itself be STRICT). Web `lib/offline-sync`, `lib/api` (generated only).

## 1. API slices (`penny-plan-backend`)

### A1. Schema, switch, and entry rules (done Dec 7 2026, commit `fb9586c` on `feat/business-v1`)
- Prisma: `Business`, `BusinessKind`, `BusinessCategory`, the three entry columns and the index (spec section 5). One additive migration. `Business` added to `USER_SCOPED_MODELS`.
- Env: `BUSINESS_MODE` (`on` / `off`, default off) in `src/config/env.ts` and `.env.example`.
- `ledger.schemas.ts`: `businessKind` and `businessCategory` on create, update and sync, both optional and nullish.
- `entries.service.ts`: the server sets `businessId` from the person's business, enforces kind → type, COST needs a category, drops `categoryId` and `debtId` on business entries. Business fields from someone with no business are ignored and the entry is saved as personal (while the switch is off nobody can have a business). The dedupe hash includes the business fields only when they are set.
- **Tests:** validation table; an old hash is unchanged; a client-sent `businessId` is ignored (break it on purpose to prove the test); a business entry from a person without a business is saved as personal; deleting the account cascades.
- **Done when:** migration applies on local Postgres, all tests pass, no behaviour change with the switch off.

### A2. Business maths, endpoints, OpenAPI (done Dec 7 2026, commit `1ef44df` on `feat/business-v1`)
- New module `src/modules/business/` with its own `CLAUDE.md` (STRICT).
- `business-math.ts`: pure functions for every number in spec section 6, whole kobo, margin without floats, local days. Shared fixture `test/fixtures/business-math.v1.json` plus `.sha256`, including spec tests 9, 10 and 15.
- `business.controller.ts` / `business.service.ts`: the routes in spec section 7 except the statement (built with the PDF in A6), all 404 with the switch off. Ranges reuse the statements' rules (`statementRange`). The summary uses aggregate queries per range, not a full entry load (database free-tier limits).
- OpenAPI regenerated.
- **Tests:** the fixture; each route; person B gets 404 for everything of person A's (break the scoping on purpose); the switch-off test.

### A3. Keep personal numbers personal (the separation sweep) (done Dec 7 2026, commit `dc718fb` on `feat/business-v1`)
This slice must merge before anything can create a business entry (A4).
- One shared filter, `PERSONAL = { businessId: null }` in `ledger/entry-scope.ts`, used by every personal total. The files that read entries today, and what each does:

| File | Business entries |
| --- | --- |
| `budgets/budgets.service.ts` (budgets, safe to spend) | left out |
| `insights/insights.service.ts`, `insights/digest.ts` path | left out |
| `ai/ai.service.ts`, `ai/assistant.tools.ts` (Ask Penny) | left out |
| `statements/statement.service.ts` (personal PDF) | left out |
| `habits/recap.service.ts` (Wrap, monthly recap) | money left out; logged days count both |
| `habits/habits.service.ts` (streaks, milestones) | counted (habit) |
| `notifications/scheduler.service.ts`, `delivery.service.ts` | "logged today" counts both; money lines left out |
| `whatsapp/whatsapp.service.ts` (today, week, safe, budgets answers) | left out |
| `capture/capture.service.ts` (usual categories for receipts) | left out |
| `debts/debts.service.ts` | left out (no business debts in v1) |
| `ledger/entries.service.ts` (list, changes, sync) | returned, with the business fields |
| `privacy/privacy.service.ts` (export, delete) | included |
| `admin/admin.service.ts` (owner dashboard counts) | counted (activity, not money) |

- **A guard test** (`ledger/entry-scope.unit.spec.ts`) finds every entry read in the code and fails on any that has not chosen: it must use `PERSONAL`, carry a comment `entries: all (why)` or `entries: business`, or sit in one of the four whole-diary files (entries, privacy, admin, business). So a future feature cannot quietly mix business money into personal numbers.
- **Leak tests:** one person with personal and business entries (a sale, a cost, a withdrawal) on the same days; safe to spend, the insights summary and the personal statement run for real and show only the personal ones. Proven by breaking it: with `PERSONAL` taken out of the budgets spending read, "spent today" became 2,500,000 kobo instead of 500,000; with one marker comment removed, the guard named the file and line.

### A3b. A withdrawal is also personal income (done Dec 8 2026, commit `2eae2c0` on `feat/business-v1`)
The owner's answer to spec section 15. The withdrawal stays one business entry; the ledger keeps a personal INCOME entry beside it (its "twin").
- `ledger/owner-draw.ts`: the twin's id is worked out from the withdrawal's (`pairedEntryId`, the same function both ways, still a valid UUID), so a retry or a second sync finds the same one. Same amount, moment, note and source; category `cat_from_my_business` ("From my business"), added by the generated migration `20261207120000_category_from_my_business`.
- `EntriesService` keeps it in step after every write that is, or was, a withdrawal: create, edit, delete, sync, an idempotent retry. A twin cannot be edited or deleted on its own (400, a rejected sync item), and no one can file their own entry under "From my business" (`RefsSnapshot.problems`). UNDO on WhatsApp removes both.
- Personal numbers need no change: the twin is an ordinary personal entry (`businessId` null).
- **Tests:** `ledger/owner-draw.unit.spec.ts`. Proven by breaking it: no twin removal on delete, no read-only guard, no reserved category; three tests failed.
- **Web follow-up (W1/W2):** hide "From my business" from category pickers; show a twin as read-only with a way to the withdrawal (`pairedEntryId` mirrored); a withdrawal logged offline shows its personal side once synced (or the phone makes the twin locally with the same id).

### A4. WhatsApp logging (done Dec 8 2026, commit `2eae2c0` on `feat/business-v1`)
- `capture/parser`: business rules in their own file (`business.ts`), kept out of the personal parser so the shared `phrases.v1.json` results cannot change: the `b ` / `biz ` prefix and spoken "business", kinds from words (sold → SALE, invested / put into the business → CAPITAL_IN, took / withdrew → OWNER_DRAW, else COST), cost categories (food and market words → STOCK; fuel → UTILITIES unless delivery words), business words for "when to ask". Its own fixture, `business-phrases.v1.json`.
- `whatsapp`: the choice on `WhatsAppLink` (two new nullable columns, `businessChoice` = MODE / BUSINESS / PERSONAL and `businessChoiceUntil`; additive migration `20261208090000_whatsapp_business_choice`). MODE lasts until local midnight; a [Business] / [Personal] answer lasts 10 minutes and never cuts business mode short. The question uses the existing pending-question pattern (`markPending(..., 'business')`, button actions `biz` / `mine`), nothing saved before the answer; typing "business" or "personal" answers too. Voice notes follow the same rules; receipts go to the business in business mode only. Undo unchanged (it removes a withdrawal's twin too).
- People without a business, a paused business, or `BUSINESS_MODE` off: the business code is never reached. A test sends the whole of `phrases.v1.json` (plus "b sold 15000" and friends) through WhatsApp and compares every reply and entry with the service built without Business mode.
- **Tests:** `capture/parser/business.unit.spec.ts` (the fixture, 31 readings and 8 mode switches, checksummed) and `whatsapp/whatsapp-business.unit.spec.ts` (26: spec tests 1, 3 to 8 and 13, midnight in the person's time zone, voice, receipts). Proven by breaking it (business words saved without asking, a paused business used, the server switch ignored): six tests failed.
- **Changed from the spec while building** (spec updated, draft 3): a bare "invested" or "withdrew" is asked first; receipts only in business mode; a debt phrase in business mode is still a personal debt. The business name heads every business save; on other replies in business mode it comes with A5.
- **Web follow-up (W3):** the add sheet's preview mirrors `business.ts` and is tested against a byte-identical `business-phrases.v1.json`.

### A5. WhatsApp questions, replies, menu (done Dec 8 2026, commit `2030364` on `feat/business-v1`)
- Questions (`whatsapp/business-questions.ts`, rules only): `business today / yesterday / this week / last week / this month / last month`, "how did we do today?", "how much did I sell", "my profit this month", `how much have I invested?` / "my capital" / "have I earned my money back". Only for someone whose business is on; a message with an amount is an entry, and "business" alone answers [Business] [Personal]. Typed and spoken. Answers come from `BusinessService.summaryFor` with the sender's own business.
- Replies in `replies.ts`, English and Pidgin (flagged for native review): sales, costs, profit and margin (a loss is shown as "costs were higher than sales by"), the biggest cost for a week or month, money put in "(not profit)"; for capital, earned back and the cash estimate ("not a bank balance").
- Buttons: after a business save [Undo] [Today's sales] [Menu]; after a business answer [Log a sale] [My business] [Menu].
- Menu: for business users "Undo last entry" becomes "My business", which opens the business list: Log a sale, Log a cost, Put money in, Take money out, Business today, This week, This month, Money put in, Business mode on/off, Undo last entry (ten rows). The business statement row comes with A6.
- Business mode: every reply starts with "🏪 <business> · business mode" unless it already names the business (kept per message with AsyncLocalStorage).
- **Tests:** `whatsapp/business-questions.unit.spec.ts` (32) and 11 more in `whatsapp/whatsapp-business.unit.spec.ts`, using the real `BusinessService` on the fake database: spec tests 9, 15 and 16, a loss, the menu for business and non-business users, the row limits, the header. Proven by breaking each rule on its own (business answers for people without a business, "My business" for everyone, the header dropped): each made its own test fail; looking up someone else's business made 36 of 37 fail.
- Database tests run for the first time on this branch (local Postgres from `docker-compose.yml`, every migration through A4 applied cleanly). The export test's header was updated for A1's two new columns. 21 other database tests already failed before any business work (WhatsApp, notifications, receipts); unchanged, not fixed here.

### A6. Business statement and month-end (done Dec 8 2026, commit `3faddd3` on `feat/business-v1`)
- `statements/business-statement-pdf.ts` and `business-statement.service.ts`: the business PDF (spec section 10) on the spending statement's pages (its drawing helpers are now exported; the spending statement is unchanged). Every total comes from `BusinessService.summaryFor`, the same as the summary endpoint. The footer adds "not accounting or tax advice".
- `POST /v1/business/statements` (in `statements/`, beside the spending one): same body as `POST /v1/statements`, **emailed** to the account's own address (the same pipeline as the personal statement); 404 with the switch off or no business; the five-a-day limit is shared with the spending statement. OpenAPI regenerated (one new path).
- WhatsApp: "business statement this month / last month / October", "b statement" (typed or spoken) send the PDF in the chat and by email; no period said asks with three buttons. The business list's "This week" row became "Business statement". Plain "statement" stays the spending one, even in business mode.
- Month end: `delivery.service.ts` puts the business PDF in the same monthly email: wrap + both PDFs, both statements alone, or the business one alone for a business-only month. Not for an unconfirmed address, a business turned off in the app, or with the switch off.
- **Tests:** `statements/business-statement.unit.spec.ts` (spec tests 12 and 17, the route, month end), 6 more in `notifications/monthly-statement.unit.spec.ts` (spec test 20, business-only month, "Stop these emails" stops both and makes nothing), 10 in `whatsapp/whatsapp-business.unit.spec.ts`, 10 in `whatsapp/business-questions.unit.spec.ts`. Proven by breaking six rules one at a time (no 404, no business filter on the entry list, the switch ignored at month end, the business PDF left out of the email, the PDF made before the settings check, the WhatsApp statement for someone whose business is off): each made tests fail. 1621 unit tests pass; the database tests show the same 21 old failures and no new ones.

### A7. Export, docs, hand-over (done Dec 8 2026 on `feat/business-v1`, not committed)
- Export: the JSON already carried the business and the CSV the business columns (A1). Now tested end to end on the real database.
- **`test/db/business.db-spec.ts`** (new, real app, real database, real HTTP, 9 tests): two people and every business route with the switch on; spec tests 2, 9, 12, 15, 17, 18 and 19 (a second app with the switch off answers 404 everywhere). `test/db/privacy.db-spec.ts`: the "fills every table" deletion test now also fills `businesses`, a sale and a withdrawal with its twin. Proven by breaking it: an unscoped business lookup made 2 tests fail; the export without the business made 1 fail.
- `CLAUDE.md`: root table (business switch, and the missing `statements` row), `prisma` (the three Business mode migrations), `business` (status, tests). `ledger`, `whatsapp`, `capture`, `statements` and `notifications` were written slice by slice.
- Docs repo: `content/developers/security.mdx` has a Business mode section (the new endpoints, each protection and its proof) and three "not done yet" rows (the tester's second pass, rate limits, plain-text names).
- Web follow-up: `WEB_FOLLOW_UP.md` in this folder (the contract, the twin, the fixtures and their checksums, W1 to W6 with "done when").
- Checks: 1621 unit tests pass; lint and typecheck clean; the database tests show the same 21 old failures and no new ones (330 pass).

## 2. Web slices (`penny-plan`), after the API is deployed

### W1. Contract, data and offline (built Dec 8 2026, not committed; see `WEB_FOLLOW_UP.md`)
- `pnpm api:generate`; `lib/queries/business.ts` (hooks for the business, summary, entries; functions for create, update, statement); keys in `lib/query/keys.ts`.
- `lib/offline-sync`: `LocalEntry` gets optional `businessKind` and `businessCategory`. IndexedDB version 3, additive, carrying every version 2 row forward (a migration test like the debts one). The outbox sends the new fields; the pull keeps them.
- `lib/business/business-math.ts`, a mirror of the API's, tested against the byte-identical `business-math.v1.json`.
- `pnpm api:map --md` updated.

### W2. Personal screens stay personal, and Settings (built Dec 8 2026, not committed; see `WEB_FOLLOW_UP.md`)
- The phone-side sweep: Home (`home-screen.tsx`), Activity, Insights, budgets, debts and the entry sheet leave business entries out (`use-local-entries.ts` gets a `personal` / `business` choice). Habit cards count both.
- Settings: "I run a business" (name, start date, optional cash now), turn off / on, with the copy from spec section 11.
- **Once W2 is live, turn `BUSINESS_MODE` on** (see "Switching it on").

### W3. Add sheet (built Dec 9 2026, not committed; see `WEB_FOLLOW_UP.md`)
- From the business screens: tabs Sale / Cost / Capital / Withdraw, cost category tiles, parser preview, offline through the outbox. Spec test 14.

### W4. Business home (built Dec 9 2026, not committed; see `WEB_FOLLOW_UP.md`)
- `/app/business` with `loading.tsx` and `error.tsx`: hero, cards, capital line, costs by category, 30-day chart (chart library loaded on this route only; check the bundle stays within the budget), recent entries. Header `Personal | Business` for business users.

### W5. Report and PDF (built Dec 9 2026, not committed; see `WEB_FOLLOW_UP.md`)
- `/app/business/report`: range picker, full breakdown, and "Email me the PDF" through `lib/queries/business.ts` (`POST /v1/business/statements` emails it, like the spending statement; there is no download route).

### W6. Words and legal (built Dec 9 2026, not committed; see `WEB_FOLLOW_UP.md`)
- Privacy notice and terms lines (spec section 12), FAQ entry, Pidgin lines listed for review. All copy in `lib/messages`; the jargon and blame tests pass.

## 3. Switching it on
1. A1 to A7 deployed with `BUSINESS_MODE` off. Nothing visible changes; the security tester can check the new code.
2. W1 and W2 deployed. The app can now tell business entries apart.
3. Turn the switch on. Business mode appears in Settings; WhatsApp business commands start working.
4. W3 to W6 follow. Until W3, business entries come from WhatsApp only.

Why this order: if the switch were on before W2, someone could log business entries on WhatsApp and the current app would show them, and count them, as personal.

## 4. Risks to watch
- **A personal total that forgets the filter.** The guard test in A3 and the phone-side sweep in W2 are the protection. Any new feature that reads entries must choose personal, business or both.
- **The personal parser's results.** All business wording lives in its own file and fixture; `phrases.v1.json` must give the same results before and after.
- **Pending questions on WhatsApp.** Adding [Business] [Personal] to the existing yes / category / debt questions: the newest question wins, and each is tested against the others.
- **Free-tier limits.** Summary queries use database aggregates; the business PDF rides in the existing monthly email (Resend: 100 a day, 3,000 a month).
- **Pidgin.** Every new reply needs a native speaker's review before the switch is turned on.
