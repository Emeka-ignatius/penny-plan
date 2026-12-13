# Business Mode v1: the web follow-up (W1 to W6)

> Dec 8 2026. The API side (slices A1 to A7, branch `feat/business-v1` in `penny-plan-backend`) is built and tested. This is the
> web repo's task list, written per the one-repo rule: the API shipped first, the web follows here. Spec: `SPEC_BUSINESS.md`
> (draft 3). Plan: `IMPLEMENTATION_PLAN.md` section 2.

**Order matters.** The server switch `BUSINESS_MODE` stays off until W1 and W2 are live, because the current app would show
business entries as personal ones. Then the switch goes on, then W3 to W6.

## What the API gives you

Run `pnpm api:generate` against the branch's `openapi/openapi.json`. Never hand-write these types.

| Endpoint | Notes |
| --- | --- |
| `POST /v1/business` | `{ name (2-40), startedOn (YYYY-MM-DD, not in the future), openingCashKobo? }`. 409 if they already have one |
| `GET /v1/business` | 404 when they never turned it on. `paused: true` when turned off |
| `PATCH /v1/business` | `name`, `startedOn`, `openingCashKobo` (null clears it), `paused` |
| `GET /v1/business/summary` | `period` (THIS_WEEK, LAST_WEEK, THIS_MONTH, LAST_MONTH) or `from` + `to`; neither means this month. Returns `period` figures (with `costsByCategory`, `bestDay`, `worstDay`, `daily`) and `allTime` (`cashEstimateKobo`, `earnedBackKobo`) |
| `GET /v1/business/entries` | `period` or `from` + `to`, `kind`, `limit` (1-100), `cursor` |
| `POST /v1/business/statements` | Same body as `POST /v1/statements`. **Emails** the PDF (there is no download route); shares the five-a-day limit with the spending statement |

- **While `BUSINESS_MODE` is off, every `/v1/business` route is 404.** Treat 404 on `GET /v1/business` as "not turned on" (and
  "not available yet"): show no business UI at all.
- **Entries:** `POST /v1/entries` and `POST /v1/entries/sync` take `businessKind` (SALE, COST, CAPITAL_IN, OWNER_DRAW) and, for a COST
  only, `businessCategory` (STOCK, PACKAGING, TRANSPORT, RENT, STAFF, UTILITIES, EQUIPMENT, MARKETING, FEES, OTHER). The kind decides
  the type: SALE and CAPITAL_IN are INCOME, COST and OWNER_DRAW are EXPENSE; a mismatch is a 400. A business entry has no
  `categoryId` and no `debtId`. **Never send `businessId`**: the schemas are strict, so it is a 400. `businessKind: null` on an edit
  moves an entry back to personal.
- `GET /v1/entries` and `GET /v1/entries/changes` return `businessKind` and `businessCategory` on every entry (null on personal ones).
- **The withdrawal's twin** (owner's decision, spec section 15): for every live OWNER_DRAW the API keeps a personal INCOME entry in
  the built-in category `cat_from_my_business` ("From my business"), same amount, moment and note. Its id is
  `pairedEntryId(withdrawalId)`: the withdrawal's id with its last 12 hex digits XORed with `0x5ca1ab1e0d0d` (the same function both
  ways; mirror `penny-plan-backend/src/modules/ledger/owner-draw.ts` and test it against a few ids from the API's unit test). The twin
  is **read-only**: editing or deleting it is a 400 (a rejected sync item). Edit or delete the withdrawal instead; the twin follows.

## Shared fixtures (byte-identical, checksum-checked, never edited)

Copy from `penny-plan-backend/test/fixtures/` into this repo's `test/fixtures/`, with their `.sha256` files:

| File | sha256 | Used by |
| --- | --- | --- |
| `business-math.v1.json` | `bfb9baab6244a08e3559e1b4612baf5dc98d0b602cf0a3d4ff4b58b6f3c6a354` | W1: `lib/business/business-math.ts` |
| `business-phrases.v1.json` | `aea08d02228506e93775f7dcd53c2f5b9ecde47b7de3ad678ae13e3db69bdf91` | W3: the add sheet's preview |

## W1. Contract, data and offline: BUILT (Dec 8 2026, not committed)
What was built, and the choices made:
- `lib/offline-sync`: IndexedDB version 3 (an index on `businessKind` only); the payload always carries both fields; `createEntry` / `editEntry` apply the server's rules before queueing; the pull compares the business fields. `migration.test.ts` opens a real version 2 database.
- **The twin is not made on the phone.** It appears on the next pull, with the id `pairedEntryId` predicts; until then only the withdrawal exists (a business entry, so no personal screen counts it). `editEntry` and `removeEntry` refuse a twin. Reason and tests: `lib/offline-sync/CLAUDE.md`.
- `lib/business/business-math.ts` and `business-fields.ts` (kind and type rules, `pairedEntryId`, `isDrawTwin`) are tested against the shared fixture and the API's vectors. Both use `BigInt(...)` calls, not `1n` literals: the web builds for ES2017.
- `lib/queries/business.ts`: `useBusiness` answers `{ available, business }`; `useCreateBusiness`, `useUpdateBusiness`, `useBusinessSummary`, `useBusinessEntries`, `requestBusinessStatement`. `docs/API_MAP.md` is refreshed.
- **Two small API changes were needed and shipped first** (backend, same branch): (1) the business `DayRow` DTO had the same name as the admin one, so the generated types for the admin overview were wrong; the business classes are now `BusinessDayRow` / `BusinessDayNet`, and `openapi-names.unit.spec.ts` fails on any duplicate class name. (2) `GET /v1/business` for someone with no business now carries `details.reason: "NOT_TURNED_ON"`, so the web can tell "available, not turned on" from "switch off on the server" (a plain 404) and show the Settings choice only in the first case.
Original brief:
- `pnpm api:generate`; `lib/queries/business.ts` (hooks for the business, summary and entries; functions for create, update and the
  statement); keys in `lib/query/keys.ts`; business numbers under the `derived` key so one invalidation refreshes them.
- `lib/offline-sync` (STRICT): `LocalEntry` gets optional `businessKind` and `businessCategory`. IndexedDB version 3, additive,
  carrying every version 2 row forward (a migration test like the debts one). The outbox sends the new fields; the pull keeps them.
- The twin: hide `cat_from_my_business` from every category picker; show a twin read-only with a way to its withdrawal. A withdrawal
  logged offline either makes its twin locally with `pairedEntryId` (the server then finds the same id) or shows the personal side
  once synced. Pick one and test it.
- `lib/business/business-math.ts`, a mirror of the API's `business-math.ts`, tested against `business-math.v1.json`.
- `pnpm api:map --md`.
- **Done when:** the fixture passes, the IndexedDB migration test passes, a business entry logged offline syncs with its kind and category.

## W2. Personal screens stay personal, and Settings: BUILT (Dec 8 2026, not committed)
What was built:
- `recentEntries(db, limit, scope)` and `useLocalEntries(scope)` take `"personal" | "business" | "all"`. Home, Activity, Ask Penny and the habits card read `"personal"`; "all" is only for how far back the phone reaches (`ensure-covered.ts`) and where "load older" carries on from. **The habits card is personal**: it shows spending observations; streaks and logged days come from the server, which counts business entries too.
- Debts need no change: a business entry never has a debt. The entry sheet does not open a business entry; the personal side of a withdrawal opens read-only (`draw-twin-view.tsx`), has no delete in Activity, and "From my business" is not offered in any category picker or in Settings > Categories (it is still named wherever a twin shows).
- Settings: `/app/settings/business` (`business-screen.tsx`), a row in the Money section only where `available`. Words in `lib/messages/business-copy.ts` and the `business` language area (English only until translated; Pidgin and the others need the usual review).
- Tests: `personal-scope.test.ts` (spec test 11, the phone side: one mixed diary through Activity's totals, Ask Penny and the lists), `entry-scope.test.ts` (a guard: every read of the phone's entries must choose a scope; only listed files may read "all"; none may read "business" yet), `business-form.test.ts`, `business-copy.test.ts`. Proven by breaking: scope ignored (6 tests failed), Home not choosing, Activity reading "all", the habits card reading "business" (each failed the guard).
- Bundle: first-load JS grew 1 to 2 kB on the app routes (`/app` 210 to 211 kB, `/app/settings` 215 to 217 kB); `/app/settings/business` is 205 kB. Those routes were already over 200 kB before this slice.
Original brief:
- Home, Activity, Insights, budgets, debts and the entry sheet leave business entries out (`use-local-entries.ts` gets a
  `personal` / `business` choice). Habit cards (streaks, logged days) count both. The twin IS personal: it counts.
- Settings: "I run a business" (name, start date, optional "cash the business has now"), turn off and on, with the spec's copy:
  "Business screens are hidden. Your business entries are kept, and come back when you turn it on."
- **Done when:** a diary with personal and business entries on the same days shows only the personal ones on every personal screen
  (spec test 11, the phone side). **Then the owner turns `BUSINESS_MODE` on.**

## W3. Add sheet: BUILT (Dec 9 2026, not committed)
What was built, and the choices made:
- `app/app/_components/entries/business-add-sheet.tsx`: tabs Sale / Cost / Capital / **Taken out** (not "Withdraw": the words tests ban it, because PennyPlan holds no money to withdraw; the spec's "Withdraw" tab is this one), ten cost tiles with an icon and a name each, a "Type it the way you say it" box, the amount, when, a note. It loads only when asked (`next/dynamic` in `app-frame.tsx`), so first-load JS is unchanged (`/app` 211 kB).
- **How a business screen opens it:** `useApp().openBusinessAdd()` (the sheet lives in the URL as `?sheet=business-add`, like the personal one, so Back closes it). **(W4 added the callers.) Nothing called it before: the Business home (W4) puts the Add button on the screen.** Until then it opens only by that link.
- **The words are read on the phone, with no signal:** `lib/business/business-words.ts` mirrors the API's `capture/parser/business.ts` and runs the shared `business-phrases.v1.json` (byte-identical, checksummed). It may decline, never disagree: where the API falls back to its PERSONAL word classifier (then OTHER) for a cost no business rule names, the phone says "choose" and leaves the tiles alone. The test pins that to the one fixture case (`b 5000`) so any other drift fails. It reads the kind, the cost's category and the amount (only when there is exactly one number); the day stays with the chips, and a bare number keeps the tab the person is on.
- `app/app/_lib/add/business-form.ts`: the card and its checks. The kind decides the type; a cost needs a category; the entry goes to the same outbox as every other one. No account chips: a business entry has no channel in v1.
- **Taken out** says, in the tab's line and in the toast, that the money is also added to their own money as money received. The twin itself still comes from the server on the next pull (W1).
- **Not offline-proof yet (closed by W4: the business is now remembered on the phone):** `useBusiness` is not kept on the phone, so with no signal the sheet cannot learn whether the person has a business. It opens anyway (the server ignores a business field from someone with no business, spec section 7), but W4's Business home must remember the business on the phone or it will not open offline from a cold start.
- Tests: `business-words.test.ts` (fixture, checksum, "declines only here"), `business-form.test.ts` (words to card, tabs, checks, and **spec test 14**: all four kinds logged with no signal stay on the phone and out of every personal screen, then sync with the right kind and category). Proven by breaking: a sale word removed (1 failed), the copy banning "withdraw" (1 failed).
Original brief:
- From the business screens: tabs Sale / Cost / Capital / Withdraw; Cost shows the ten category tiles; offline through the outbox.
- The parser preview mirrors `penny-plan-backend/src/modules/capture/parser/business.ts` and is tested against `business-phrases.v1.json`
  (it may decline, never disagree).
- Withdraw says the money is also added to their personal money.
- **Done when:** spec test 14 (logging works offline in the business screens and syncs with the right kind and category).

## W4. Business home: BUILT (Dec 9 2026, not committed)
What was built, and the choices made:
- `/app/business` (`app/app/business/`, with `loading.tsx` and `error.tsx`): the person's business name and "This month", the hero (net profit: green at 0 or more, plain red text below, never shaming, with the loss-month line), Sales / Costs / Margin cards, "Capital in" and "Earned back" (hidden with no capital) with "Cash the business should have" and "Worked out from what you logged. It isn't a bank balance.", costs by category as bars, a 30-day daily profit chart, and the 8 newest business entries. Empty: "Log your first sale or cost to see how the business is doing."
- **Every number is worked out on the phone** from the business entries it holds (`_lib/business-home.ts` over `lib/business/business-math.ts`, the shared-fixture maths), so it works with no signal and counts an entry the moment it is logged. The spec's day (profit 18,000, margin 40%) and cash estimate (258,000) are tests. If the phone holds 10,000 or more business entries the all-time lines are hidden rather than guessed.
- **The chart is plain bars, no chart library** (`profit-bars.tsx`, like Home's `DayBars`): nothing for the 200 KB budget to pay for, and a list in words sits under it for screen readers. `/app/business` is 186 kB first load.
- **The business is remembered on the phone** (`lib/offline-sync/saved-business.ts`, one `meta` row, cleared and parked with the diary), so the screens open offline from a cold start. `resolveMyBusiness` decides: the server's answer wins; the phone's memory is used only when the server could not be asked; while waiting nothing is shown, so a business turned off elsewhere never flashes up. Closes the W3 note.
- **`Personal | Business`** (`mode-switch.tsx`) sits at the top of Home and of the Business home, for people with Business mode on only. It is not in the top bar: the bar has no room for it on a phone, and the spec only needs it to move between the two homes.
- **The big Add button follows the screen**: on `/app/business` it opens the business Add sheet (W3), everywhere else the personal one. A turned-off business shows "Business mode is turned off" with "Turn it on in Settings"; no business at all goes back to Home.
- The guard test (`entry-scope.test.ts`) now lists the one file that reads business entries (`use-business-entries.ts`) and fails if it reads anything else. Proven by breaking: it read "all" (the guard failed); the figures counting personal entries (a test failed).
- **Was not built here, now built as W7:** opening, changing and deleting a business entry from the Business home. "Last 7 or 30 days" and other periods on the home are still not in the spec.
- Bundle: Home grew 2 kB (`/app` 211 to 213 kB; over 200 kB before this slice too) for the switch and the remembered business.
Original brief:
- `/app/business` with `loading.tsx` and `error.tsx`: hero (net profit this month; green when 0 or more, plain red text below, never
  shaming), cards (sales, costs, margin), "Capital in ₦X · earned back ₦Y" (hidden with no capital), costs by category, a 30-day daily
  profit chart (the chart library loads on business routes only; check the 200 KB budget), recent business entries.
- Header `Personal | Business` for business users only.
- Empty: "Log your first sale or cost to see how the business is doing." Loss month: "Costs were higher than sales this month.
  Here's where it went." Cash estimate: "Worked out from what you logged. It isn't a bank balance." Never call it a balance, wallet
  or account.

## W5. Report (BUILT Dec 9 2026, not committed)
- `/app/business/report` (with `loading.tsx` and `error.tsx`), opened by a "Full report" link in the Business home's header. Range picker (this week, last week, this month, last month, my own dates), then the section 6 breakdown: net profit, sales, cost of goods, gross profit, running costs, margin, capital put in, taken out, best and lowest day, costs by category, a day-by-day chart (up to 62 days), and the cash estimate under "Right now". "Email me the PDF" calls `requestBusinessStatement`.
- **Figures are worked out on the phone** (`business/_lib/report.ts`), with the shared business maths, so the screen works with no signal and agrees with the PDF. `reportRange` mirrors the API's `statementRange` (weeks start Monday; "this" ones run to today; my own dates need both days, in order, at most a year, not starting in the future, and stop at today) so the screen and the PDF cover the same days. Tested in `report.test.ts` (16 tests: the ranges, the spec day, the cash estimate, personal and deleted entries left out, midnight, the read limit).
- **The cash estimate is "Right now"**, not "at the end of the days picked": the spec defines it over all entries, and a past range must never look like a past balance. Capital put in and Taken out are for the days picked.
- **At the read limit** (10,000 business entries) a range that reaches back past the oldest entry read shows "these figures may be short, the emailed PDF has all of them", and the cash estimate is hidden. Nothing is guessed.
- **Reuses the spending statement's rules and words**: `statementRequest` (same body, same checks) and `statementProblem` (the shared five-a-day limit and "a moment ago" arrive as 429 reasons and show the same calm lines). The sheet's lines for sent, empty, waiting, needs a signal come from the statement copy; the new ones (report rows, "Email me the PDF", the "not accounting or tax advice" note) are in `business-copy.ts`.
- The cost bars are now one shared component (`CostBars`) used by the Business home and the Report.
- Not built: a download (the API has none), a custom day-by-day chart for long ranges, or comparison with an earlier period.

Original brief:
- `/app/business/report`: a range picker, the full breakdown (spec section 6), and "Email me the PDF" (`POST /v1/business/statements`,
  as the spending statement's sheet does; there is no download route). Handle 429 (the shared limit) calmly.

## W7. Change or delete a business entry (BUILT Dec 13 2026, not committed)
Not in the first spec; added after the owner asked for it (a mistake found after the 10-second Undo had no way out).
- **Tap a row** in "Recent entries" on the Business home to open `BusinessEntrySheet` (`?entry=<id>`, the same address the personal sheet uses). It is the Add sheet's card filled in from the entry: tabs, the ten cost tiles, the day, the note, "Save" and "Delete". It saves through `editEntry` / `removeEntry`, so it works with no signal, and a delete has the same 10-second Undo as a personal one.
- **Two sheets, one address, never both.** The personal sheet already skipped business entries; the business sheet opens only a live entry with a business kind (`isEditableBusinessEntry`). The personal side of a withdrawal has no kind, so it is never offered here and stays read-only; edit or delete the withdrawal and the server changes it.
- **Only the business screens load it** (`app-frame.tsx` mounts it on `/app/business` routes), so personal-only people download nothing for it.
- **The time of day is kept** unless the day is changed (`checkBusinessEdit`): picking nothing must not move an entry to "now".
- **"Show more"** under the list walks further back, 25 at a time, through everything the phone holds (`homeFigures().list`). No new screen.
- The cost tiles and the line under the tabs are now one shared file (`business-sheet-parts.tsx`) used by both business sheets.
- Tests: `business-edit.test.ts` (15) and one in `business-home.test.ts`; the guard (`entry-scope.test.ts`) lists the new sheet's direct read and why. Proven by breaking: letting the sheet open a personal entry (2 tests failed) and making every edit move the entry to now (3 failed).
- Not done: a search or month filter for a long history; editing from the Report.

## W6. Words and legal (BUILT Dec 9 2026, not committed)
- **Privacy Policy** (`docs/v2/PennyPlan Privacy Policy.md`, shown at `/privacy`): a new "what we collect" bullet (the business's name, start day, optional opening cash, which entries are business ones and their kind and cost category; kept when turned off); a new "how we use it" line (to show business numbers and make the business statement, basis Contract, taking money out also shows as money received); the monthly statement email now says the business statement is a second PDF in the same email; retention says the business is kept while the account is open and removed when it is deleted; the download line says the full copy includes the business.
- **Terms of Service** (`docs/v2/PennyPlan Terms of Service.md`, shown at `/terms`): a paragraph in section 1 that Business mode is a record of what was logged, not accounting or tax advice, not a cash or bank balance, and no replacement for an accountant or required records; section 5 says business figures are only as accurate as what is logged.
- **Effective dates are NOT changed.** The Terms promise 30 days' notice for important changes and the Privacy Policy promises to tell people before a change takes effect. The owner decides the dates and the notice when Business mode goes live. These texts are not legal advice: they should be read by whoever reviews the legal pages before they ship.
- **FAQ** (`lib/faq.ts`, a "Business mode" group of seven answers, on `/faq`, in the FAQ data for search engines and in `llms.txt`): what it is, whether it mixes with the personal budget, the cash figure is an estimate not a bank balance, not accounting or tax software, the business statement, logging on WhatsApp, what turning it off does. **The FAQ is public and describes a feature that stays switched off until `BUSINESS_MODE` is on, so ship the web and turn the switch on together** (or hold the FAQ group back until then).
- `lib/legal/business-words.test.ts` (8 tests) reads the real policy and terms files and the FAQ: the policy lists what is kept and why, says the statement rides in the monthly email and that deleting the account removes the business; the terms say "not accounting or tax advice" and "not your real cash or bank balance"; the FAQ has no jargon or blame and says the cash is an estimate. Proven by breaking: removing the tax-advice words from the terms and the "estimate" word from the FAQ each failed a test.
- **Pidgin review list:** `PIDGIN_REVIEW.md`. The app's 123 business lines have no Pidgin yet (English shows); the API's WhatsApp and monthly-email Pidgin lines are listed side by side with the English, with questions for the reviewer. Corrections to the API's lines are a task in the backend repo.
- Not done: the docs repo's `policies` page (a draft of principles) was left alone; `pennyplan.com.ng` marketing pages and guides do not mention Business mode.

Original brief:
- Privacy notice: what is kept for a business (its name, start date, opening cash, which entries are business ones), why (to show
  business numbers; Contract), and that it goes with the account. Terms: business numbers are a record of what was logged, not
  accounting or tax advice.
- FAQ entry. All copy in `lib/messages`; the jargon and blame tests pass. Pidgin lines listed for a native speaker's review, together
  with the API's (the business replies in `penny-plan-backend/src/modules/whatsapp/replies.ts` and the monthly email lines in
  `notifications/recap-email.ts`).

## Not in v1
Moving old "Business stock / Business sales" personal entries into the business: offered in a later slice, never automatically.

## W8. "Business mode is new" announcement (BUILT Dec 13 2026)
A one-time pop-up on Home, copied from the My Debts one (bottom sheet on a phone, two-column dialog on a wide screen).
- **Files:** `app/app/_components/announce/business-announcement.tsx` and `business-art.tsx`; mounted (own chunk) in `home-screen.tsx`; gate `showBusinessAnnouncement` in `app/app/_lib/announcements.ts`; copy `announce*` in `lib/messages/business-copy.ts`.
- **Shows only when:** signed in, set up, past the Home tour, nothing else open, the server has Business mode, the person has no business (on or turned off), and they have not seen it. Seen = closed, "Maybe later" or "Set up my business". Remembered per account on the phone (`pp-announce-business:<userId>`).
- **Never with the debts pop-up:** it waits until the debts one was already gone when the visit began (seen, or they keep debts), so the two never come back to back.
- **"Set up my business"** goes to `/app/settings/business`.
- **Tests:** `announcements.test.ts` (gate and memory). Proven by dropping the "has a business" and "debts first" rules: 2 tests failed.
- **Not checked in a browser.** Needs a signed-in session on a server with `BUSINESS_MODE=on`, a person with no business, and the Home tour done. To see it again, clear `pp-announce-business:<userId>` in localStorage.
- The onboarding spec (`SPEC_BUSINESS_ONBOARDING.md`) comes next; this pop-up still serves existing users after it ships.

## W9. Business navigation and Activity (BUILT Dec 13 2026)
On the business side the bar and side rail show **Home, Activity, Report, Personal**, and Add adds to the business. Settings keeps the side you came from.
- **Files:** `_lib/nav-side.ts`, `_components/app-shell.tsx`, `business/activity/`, `business/_components/business-activity.tsx`, `business-entry-line.tsx`, `business/_lib/activity.ts`, `_lib/load-older.ts`.
- **Why:** `/app/activity` from Business mode showed personal entries.

## W10. Business in setup (BUILT Dec 13 2026)
Spec and notes: `SPEC_BUSINESS_ONBOARDING.md` sections 3 to 7 and 14.
- **Files:** `_lib/onboarding-path.ts` (screens, resume, effective use), `_lib/business-setup.ts` (the guard: no business entry before the business exists), `onboarding/_components/business-setup.tsx`, `first-sale.tsx`, `onboarding-flow.tsx`, `setup-panel.tsx`.
- **Needs** the API with `useFor` and `onboardedAt`, and its migration applied.

## W11. Business tour, empty states and Settings (BUILT Dec 13 2026)
- `TourId` "business" on `/app/business`. A tour now waits for its first stop (up to four seconds) before starting.
- `_components/own-money-line.tsx` on empty Personal screens, for business only.
- `settings/_components/use-for-card.tsx` on Profile; rules in `_lib/use-for-change.ts`.
