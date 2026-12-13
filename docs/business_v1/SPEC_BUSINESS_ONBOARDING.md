# Business onboarding: spec

> Status: draft 2, Dec 13 2026. The owner approved building it, with business mode getting its own navigation (D2). The owner's draft 1, checked against the code in both repos and corrected where the code would not allow it. Section 12 lists every change from draft 1 and why. Section 11 lists the decisions still open, each with the default this draft uses. Follows `SPEC_BUSINESS.md` and `IMPLEMENTATION_PLAN.md` (Business mode v1 is live with `BUSINESS_MODE=on`). Section 14 tracks what is built.

## 1. Goal
Someone who comes to PennyPlan for their business can set it up from the first screen. Today they have to finish personal setup, then find "I run a business" in Settings.

## 2. Decision: one onboarding with a fork, not a second flow
- One account, one sign-in, one first-run flow. A business owner is still a person (a withdrawal is also personal income), so there is no separate "business account".
- Step 1 gets one new question. What follows depends on the answer.
- **Never more than four screens, on every path.** (DESIGN.md is updated first, see section 8.)
- The question is a preference about where to start, not a lock. It never hides or deletes anything (section 6).

## 3. The three paths

| Screen | My spending (unchanged) | My business | Both |
| --- | --- | --- | --- |
| 1 | Name, language, **"What will you use PennyPlan for?"** | same | same |
| 2 | How money comes in | **Your business** | **Your business** |
| 3 | Where your money lives | Log a first sale | **Your own money** (how it comes in, plus where it lives, optional) |
| 4 | Log a first spend | n/a (3 screens) | Log a first sale |
| Lands on | `/app` (Personal) | `/app/business` | `/app/business`, switch shows Personal one tap away |

"Setup is done" happens at a different save on each path (section 4). The first-sale and first-spend screens always come after it, as they do today.

### Screen 1: the new question
- Three large tiles, one choice: **My spending**, **My business**, **Both**. Nothing preselected.
- Saved with name and language, as `useFor`.
- Under the tiles: "You can change this later in Settings."
- It must fit a 360 x 640 phone without pushing the Continue button off screen (name box, five language tiles and three tiles). If it does not fit, the language tiles get smaller; the question does not move to a fifth screen.

### Screen 2, business paths: Your business
- Business name (required).
- When you started (date, defaults to today).
- Money you put in to start (optional, naira, quick chips ₦50k / ₦100k / ₦250k / ₦500k, plus "Skip, add it later"). It is capital, not "cash now": the Settings form still has "Cash the business has now", and Settings says which one to use (capital is better, because "Earned back" needs it).
- Line at the bottom: "PennyPlan only keeps the record. It never holds your money."
- **Continue needs a connection.** It creates the business (`POST /v1/business`). Offline, nothing is lost and nothing is queued: every box keeps what was typed and a calm line says "We need a connection to set up your business. Your answers are kept." Continue works when the signal is back.
- Only after the server confirms the business, and only if money was entered, the capital entry (CAPITAL_IN, dated the start date) goes through the outbox with a client UUID.
- No "what you sell" question in v1 (section 12).

### Screen 3, business only: Log a first sale
- Same component as "log a first spend", with business wording and the business parser preview (`business.ts` mirror): "Type a sale the way you'd say it, like *sold 5 packs 12500*."
- Sale / Cost toggle, Sale by default. Saved as a business entry (SALE, or COST with a category).
- "Skip for now" is allowed, as on the personal step.
- Business-only people skip "where your money lives": those channels are personal tags, and a business entry has no account, so the question would collect something nothing uses.

### Screen 3, Both: Your own money
- "How money comes in" (the four tiles) is required, as today, because it ends the personal setup.
- "Where your money lives" sits under it as an optional row: the four wallets and Cash, with "More" opening the rest. It can be skipped. If the screen does not fit a 360 x 640 phone with the button visible, channels move out of onboarding to a Home reminder card and this screen is the four tiles only.
- Do not add a fifth screen.

### Screen 4, Both: Log a first sale
Same as screen 3 for My business. Business first, because that is where they said they came for.

### Where they land
- **My business:** Business home, with its own tour (section 7). The Personal side still exists and its screens get calm empty states ("Track your own spending too. Text it the same way."), never a nag or a badge.
- **Both:** Business home, with the Personal | Business switch visible and the current navigation.
- **My spending:** exactly as today. Business stays in Settings, and now also in the one-time "Business mode is new" pop-up on Home.

## 4. When setup counts as finished
Today the last write of "where your money lives" saves `incomePattern`, and that is what marks setup as done (`finish()` in the onboarding flow). The business-only path never asks that question, so setup needs its own marker.
- Add `onboardedAt` (timestamp, nullable) on the user. **The server stamps it; the client never sends a time.** The client asks with `PATCH /v1/me { "onboarded": true }`, which sets `onboardedAt` to now if it is still null.
- Stamped at: My spending, the save that ends screen 3 (same moment as today); My business, right after the business is created on screen 2; Both, the save that ends screen 3.
- `needsOnboarding` becomes "`onboardedAt` is null". Backfill: every existing user with `incomePattern` set gets `onboardedAt = createdAt`.
- If the stamp call fails after the business was created, the person stays in onboarding; coming back, the resume rule below finishes the stamp silently.
- **Resume** is a small pure function of `(useFor, business exists, onboardedAt)`, with tests:
  - `useFor` null: screen 1.
  - `useFor` My spending: screen 1, as today (the saved name and language fill in).
  - `useFor` My business or Both, no business yet: screen 2.
  - My business, business exists, not stamped: stamp, then the first-sale screen.
  - Both, business exists, not stamped: screen 3.
- `app-frame` sends people who need onboarding to `/app/onboarding`; the page works out the screen from the rule above, not from `?step=` alone. `?step=` keeps working for Back.

## 5. API changes (`penny-plan-backend`, ships first)
All additive.
- **User:** `useFor` enum `PERSONAL | BUSINESS | BOTH`, nullable (existing users stay null; section 6 says how null is read). `onboardedAt` as above. Both on `GET /v1/me`; `useFor` and `onboarded: true` on `PATCH /v1/me`.
- **Security:** the `PATCH /v1/me` allowlist ("only name, bankNames, toursSeen, language, incomePattern, timezone; anything else is rejected") gains `useFor` and `onboarded` and nothing else. A test proves a client-sent `onboardedAt`, `role`, `email` or `id` is still refused.
- **Business entry with no business:** today the server saves it as a plain personal entry (it never refuses money that moved). That stays, because refusing could lose an entry. The safeguard is on the web (section 7): no business entry is queued until the business is confirmed. The API gets a test that pins today's behaviour, so nobody changes it by accident.
- **Migration:** one additive migration plus the `onboardedAt` backfill. `User` is already user-scoped.
- **OpenAPI** regenerated; the web runs `pnpm api:generate`.
- STRICT modules touched: `prisma` and `users`. Each PR says what changed and why.

## 6. How `useFor` is read (one rule, used everywhere)
`useFor` is what the person said; what the app does follows the **effective use**, which also looks at the business:

| `useFor` | Business | Effective use |
| --- | --- | --- |
| null | none | Personal |
| null | on or off | Both if it is on, else Personal (existing users, never asked) |
| Personal | on | Both (they chose to keep it on, see Settings below) |
| Personal | none or off | Personal |
| Business | on | Business only |
| Business | none or off | Personal (a business-only person who turns the business off is not dropped on an empty screen) |
| Both | on | Both |
| Both | none or off | Personal |

Landing, navigation, the empty states and the WhatsApp default all use the effective use, never `useFor` on its own.

**Settings: "What I use PennyPlan for."** The same three tiles.
- Changing it never deletes anything.
- Choosing My business or Both with no business opens the "I run a business" page; `useFor` is saved only once the business exists.
- Choosing My business or Both with the business turned off turns it on again, after asking.
- Choosing My spending with the business on asks: "Turn off Business mode too?" [Turn it off] [Keep it on]. Turning it off pauses it (entries kept). Keeping it on saves Both, not My spending.
- Turning Business mode off or on in Settings never changes `useFor`.

## 7. Web changes (`penny-plan`, after the API)
- `onboarding-flow.tsx`: the screen 1 question, the paths, the resume rule. The path itself (`useFor` to the list of screens) is a pure function with tests, since the repo has no component tests.
- New `business-setup.tsx` (screen 2) and a business variant of `first-spend.tsx` that reuses the Add sheet's parser preview.
- **The business entry guard:** one function decides whether a business entry may be queued: only when the server has confirmed the business. A test fails if a business entry is enqueued while the business is unconfirmed (offline at screen 2, or a failed create).
- `app/app/_lib/onboarding.ts`: `needsOnboarding` reads `onboardedAt`. New `effectiveUse(useFor, business)` from section 6.
- **Landing:** only the redirect right after setup follows the effective use. Later opens go where the person was, and tapping Personal never bounces them back.
- **A Business tour** (`TourId` "business", on `/app/business`). Without it a business-only person never finishes the Home tour, and everything that waits for it (the debts and Business announcements, the primers) never shows. For a business-only person, "settled in" means onboarded plus the Business tour seen.
- **Business navigation, for everyone on the business side (Both as well as Business only):** the bar and side rail follow the side you are on. Business screens show **Home, Activity, Report, Personal**, with Add adding to the business; Settings keeps the side you came from. Business Activity is a new screen listing business entries only. Personal screens keep today's navigation. (The owner found that "Activity" from Business mode showed personal entries.)
- Personal empty states for Business only: Home, Activity, Insights, Budgets.
- All copy in `lib/messages` and the i18n areas for EN, PCM, YO, IG and HA. Non-English lines are flagged for review and fall back to English until reviewed. The jargon and blame tests pass. Screen 1 shows right after the language is picked, so the new lines in that language are reviewed first.
- **Old cached app:** an old web build decides "done" by `incomePattern`, which a business-only person never sets. API ships first; the web deploy bumps the service worker; nobody can pick My business until the new web is live.

## 8. DESIGN.md (first, before any screen)
Per CLAUDE.md, the design change is proposed before building:
- The onboarding rule says "max 4 steps, Sign in is step 1". The code treats sign-in as its own page and has four setup screens. Update the rule to say that, and add the three paths.
- Screen 1 gets the three choice tiles (same tile component as the language tiles).
- The Business-only navigation (section 7).

## 9. WhatsApp (API, after section 5)
- **No new question and no business creation.** WhatsApp is linked with a one-time code made in the app, so by then the person has been through screen 1 and `useFor` is set. WhatsApp still never creates a business (`SPEC_BUSINESS.md` section 8 stands, and `reply.noBusiness` stays).
- **Effective use Business only:** plain messages go to the business, with no `b` prefix. To log something personal they start with "me" or "personal" ("me lunch 2000"). The menu shows the business list first. Undo works as today.
- **Voice notes and receipts keep the [Business] [Personal] ask,** even for business-only people. A groceries receipt is more likely personal than a cost, and a wrong guess cannot be moved between personal and business later (it has to be deleted and retyped).
- **Both** is unchanged from v1 (personal by default, `b` prefix or business mode for business). "me" also works in business mode.
- The "me" prefix is stripped before the personal parser runs, so `phrases.v1.json` gives the same answers before and after.
- Existing users are never asked and nothing changes for them. They can change it in the app (section 6).
- Replies in English and Pidgin. Every new Pidgin line goes to the native review (`PIDGIN_REVIEW.md`).

## 10. Acceptance tests
1. My business: three screens, lands on `/app/business`; "how money comes in" and "where your money lives" were never asked; the Business tour runs.
2. Both: four screens; screen 3 has the income tiles and the optional channels row; lands on Business home with the switch visible.
3. My spending: the screens, order and saves are the same as today (the path function returns today's list, and the browser check matches).
4. Money put in at screen 2 appears as capital on Business home and in the business summary, and in no personal total.
5. The first sale shows as today's profit on Business home and never in safe to spend.
6. Offline at screen 2: every box keeps what was typed, Continue says why, and **no entry of any kind is queued** until the business exists. A test fails if a business entry is enqueued while the business is unconfirmed.
7. Leaving after screen 2 (Both) and coming back resumes at screen 3 with the business kept; `onboardedAt` stays null until screen 3 is saved. For My business, the stamp is retried silently.
8. Backfill: existing users with `incomePattern` get `onboardedAt`, so nobody is sent back to onboarding after deploy (break the backfill on purpose to prove the test).
9. Security: a client cannot set `onboardedAt`, `role`, `email` or `id` through `PATCH /v1/me`; `onboarded: true` stamps once and never moves it.
10. API: a business entry for someone with no business is saved as a personal entry, as today (pins the behaviour).
11. `effectiveUse` matches every row of the section 6 table.
12. WhatsApp, business-only: "sold 15000" saves a SALE with no prefix; "lunch 2000" saves a business COST (under Other costs when the words name no category, as in v1); "me lunch 2000" saves a personal entry; a voice note or receipt asks [Business] [Personal].
13. WhatsApp, a person whose business is turned off: plain messages are personal, as today.
14. Existing users on WhatsApp are never asked anything new, and `phrases.v1.json` is unchanged.
15. Changing `useFor` in Settings deletes nothing. Choosing My spending with the business on asks to turn it off, and "Keep it on" saves Both.

## 11. Decisions for the owner (defaults in brackets)
- **D1** Business-only people skip "where your money lives" (3 screens). [Yes] The alternative is adding an account to business entries, which is new API and web work.
- **D2** Business mode has its own navigation: Home, Activity, Report, Personal. **Decided: yes** (Dec 13 2026), for Both people too.
- **D3** WhatsApp keeps refusing to create a business, and has no welcome question. [Yes]
- **D4** Voice and receipts still ask for business-only people. [Yes]
- **D5** A business entry with no business stays a personal entry on the server, and the web guard prevents it. [Yes] The alternative, refusing it, risks losing an entry.
- **D6** Both: channels are an optional row on screen 3. [Yes, with the Home reminder card as the fallback]
- **D7** Track the screen 1 choice on the owner dashboard, as counts only. [Yes, with the growth dashboard; not in O1]
- **D8** "me" works in business mode for Both. [Yes]

## 12. Changes from draft 1
- **Offline at screen 2** no longer queues anything: a business entry that reaches the server before the business exists is saved as personal and stays there, which would break tests 4 and 5. Continue now needs a connection (sections 3, 7, 10).
- **WhatsApp welcome question and business creation removed.** The link code is made in the app, so the question would almost never run, and creating a business in chat reversed the v1 decision. O2 shrinks to routing and "me" (section 9).
- **Business-only skips "where your money lives."** Channels are personal tags and a business entry has no account, so the draft's "where do your sales and costs go?" collected data nothing uses (sections 3, 11).
- **"What you sell" removed.** Draft 1 said it picked quick-add chips and also that nothing read it. The Add sheet has no chips, so it would have added a question, a field and a migration for no result.
- **Server stamps `onboardedAt`** rather than trusting a client time, and the `PATCH /v1/me` allowlist and its test are spelled out (sections 4, 5).
- **Resume rule written down.** Today the flow always restarts at screen 1, so "resume at screen 3" was new logic (section 4).
- **One effective-use rule** replaces "treated as Personal, or Both if they have a business," and covers the case where Settings and `useFor` disagree (section 6).
- **Business tour and business-only navigation added.** Without the tour, a business-only person never finishes the Home tour, so the announcements and primers that wait for it never show. Without a different nav, three of four tabs are empty (section 7).
- **Voice and receipts keep the ask** for business-only people on WhatsApp (section 9).
- **DESIGN.md update first**, and the screen 1 and Both screen 3 height checks on a small phone (sections 3, 8).
- **Capital versus "cash now"** explained, and the old cached app noted (sections 3, 7).
- Tests that need a browser are separated from the ones the code can prove, because the repo has no component tests (section 10).

## 13. Build order
1. **O0, design:** update DESIGN.md (section 8); check screen 1 and Both screen 3 on a 360 x 640 phone.
2. **O1, API:** `useFor`, server-stamped `onboardedAt` with backfill, the allowlist, OpenAPI. Tests 8 to 10.
3. **O2, API:** WhatsApp business-only default routing, the "me" prefix, the ask for voice and receipts. Tests 12 to 14. `phrases.v1.json` must give the same results before and after.
4. **O3, web:** regenerate the client, the path and resume functions, `effectiveUse`, the fork and the screens, the entry guard, landing. Tests 1 to 3, 6, 7 and 11.
5. **O4, web:** the Business tour, business-only navigation, the personal empty states, Settings, copy and translations. Test 15.
6. Before launch: the owner's read of the privacy policy line for `useFor` (what it is for: where to start and the WhatsApp default; counts only on the dashboard), and the Pidgin review.

## 14. Built so far
Built Dec 13 2026, **not committed, not deployed**. Deploy in this order: apply the migration, then the API, then the web.

- **Business navigation and Activity** (web): done.
- **O0** (DESIGN.md): done. Checked in headless Chrome at 360 x 640: Continue is on screen on screens 1, 2 and 3, and "Log it" on screen 4.
- **O1** (API): done. Migration `20261213090000_onboarding_use_for` is **not applied to Neon**. The new API reads the new columns, so it must not run against a database without them.
- **O2** (API): done.
- **O3** (web): done.
- **O4** (web): done: the Business tour, the empty states, "What I use PennyPlan for" in Settings, the capital hint, English copy.
- **Still to do:** Pidgin and the other languages (English shows), the owner's read of the new privacy policy line, D7 (dashboard counts), and a check on a real phone with a real sign-in.

Where the build differs from the draft above:
- **The phone's main button stays pinned** to the bottom of the question screens, so it is never off screen. The language and "use for" tiles are shorter and lose their second line on a phone.
- **Money chips** read ₦50k / ₦100k / ₦250k / ₦500k. The "Skip, add it later" link is a line under the box: leaving it empty is skipping.
- **Announcements still wait for the Home tour**, not the Business tour (section 7). They show only on Personal Home, where the Home tour runs first; using the Business tour would put a pop-up on top of it.
- **For business only, the Home tour leaves out its WhatsApp stop**, and the WhatsApp card, hint and Settings page say that a plain message goes to the business and "me" is for their own money.
