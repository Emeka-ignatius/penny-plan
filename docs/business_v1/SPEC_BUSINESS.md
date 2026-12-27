# SPEC: Business Mode (v1)

> Status: draft 3, Dec 8 2026. The owner's first draft, checked against the code in both repos and corrected where the code or the
> platform would not allow it. Section 16 lists every change from the first draft and why. The build order and tasks are in
> `IMPLEMENTATION_PLAN.md` in this folder. Section 15 has the owner's answers (Dec 7 2026).

## 1. Why
Small business owners (food vendors, traders, side hustles) mix business and personal money and cannot answer three questions:
1. How much have I put into this business?
2. What did I sell and what did it cost me?
3. Am I actually making profit?

Real example: a food vendor buys ingredients at the market on Saturday, cooks and sells on Sunday, and has no clear way to see capital vs costs vs sales vs profit.

Business mode keeps business money separate from personal money and answers those three questions. PennyPlan stays non-custodial: it records money, it never holds or moves it.

## 2. Scope
**In v1**
- One business per user (name, start date, and optionally the cash it already had).
- Every entry is either personal (the default) or business.
- Business entry kinds: Sale, Cost, Capital in, Owner withdrawal.
- Business cost categories (a fixed list, section 4).
- Business home, profit report, business statement (PDF), sent at month end with the personal one.
- WhatsApp logging and questions for business.
- Works offline in the app, like personal logging.

**Not in v1**
Inventory and stock counts, spoilage tracking, invoices, customers, sales on credit, staff accounts, more than one business, tax, per-product profit, bank sync, business budgets, business debts (owing a supplier), Ask Penny about the business, and moving older personal entries into the business (a later slice, section 15).

## 3. Rules
- **Personal stays the default.** Nothing changes for people who never turn on Business mode: same screens, same WhatsApp replies, same numbers.
- **One line between the two.** A personal number reads only entries with no business (`businessId` is null). A business number reads only that person's business entries. Business entries NEVER count toward personal budgets, safe to spend, personal insights, the weekly digest, Wrap, the monthly recap, personal statements or Ask Penny. Personal entries never count toward business numbers. Every place in both repos that adds up entries is listed in the plan and has a test.
- **A withdrawal is also personal income** (owner's decision, Dec 7 2026). When Ada takes ₦10,000 from the business, the business shows "Taken out for you" and her own money shows ₦10,000 received, in the built-in category "From my business". The app keeps that personal entry beside the withdrawal: it is made, changed and deleted only with the withdrawal, never on its own, so the two can never disagree, and every personal number counts it like any other income. No one can choose "From my business" for an entry of their own.
- **The habit counts both.** A business entry counts as "logged today" for streaks, reminders and milestones: those are about the logging habit, not about money. (Owner confirmed, Dec 7 2026.)
- **The server decides which business.** `businessId` is never accepted from a client. The server sets it from the signed-in person's own business.
- **Never refuse, never lose.** A business entry that arrives after Business mode was turned off (logged offline before) is still saved to the business. An entry is never dropped because of business rules.
- **Non-custodial words.** "Cash the business should have" is an estimate from what was logged. Never call it a balance, a wallet or an account.
- Money is integer kobo. Show naira at the edge only (`lib/money.ts` on the web).
- All derived numbers (profit, margin, cash position, payback) are worked out when asked, never stored.
- **One repo at a time:** the API ships first (schema, endpoints, parser, statements), then the web. Business mode stays switched off (the server setting `BUSINESS_MODE`) until the web can show it. While it is off no business can be created, so no one can have business entries that an older app would show as personal (plan, "Switching it on").

## 4. Concepts
**Entry kinds (business only)**
| Kind | Meaning | Money | Example |
| --- | --- | --- | --- |
| SALE | Money in from customers | in (`INCOME`) | "sold jollof 15000" |
| COST | Money spent on the business | out (`EXPENSE`) | "ingredients 8500" |
| CAPITAL_IN | Owner puts own money into the business | in (`INCOME`) | "invested 200k" |
| OWNER_DRAW | Owner takes money out for personal use | out (`EXPENSE`) | "took 10k from business" |

Every entry already has a type (`EXPENSE` or `INCOME`). For business entries the kind decides it, as in the table, and the server enforces that.

**Cost categories**
`STOCK` (stock / ingredients / goods to sell), `PACKAGING`, `TRANSPORT` (delivery / logistics / market trips / fuel for the delivery bike), `RENT` (shop / space), `STAFF`, `UTILITIES` (cooking gas, generator fuel, light, water), `EQUIPMENT` (one-off tools, pots, cooler), `MARKETING`, `FEES` (POS / bank charges), `OTHER`.

- **Cost of goods** = STOCK + PACKAGING. Everything else is operating cost.
- In business, food and market words ("rice", "tomatoes", "foodstuff") mean STOCK, not personal Food.
- Fuel is UTILITIES, unless the words say delivery, bike, okada or trip (then TRANSPORT).
- There is no LOSS category: see section 16.

## 5. Data model (API repo, Prisma, additive migration)
```prisma
model Business {
  id              String    @id @default(cuid())
  userId          String    @unique
  name            String    // 2 to 40 characters
  startedOn       DateTime  @db.Date
  openingCashKobo Int?      // cash the business already had when the person started logging; entered by them, optional
  pausedAt        DateTime? // Business mode turned off: UI hidden, data kept
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("businesses")
}

enum BusinessKind { SALE COST CAPITAL_IN OWNER_DRAW }
enum BusinessCategory { STOCK PACKAGING TRANSPORT RENT STAFF UTILITIES EQUIPMENT MARKETING FEES OTHER }

// Entry: add nullable columns
model Entry {
  // ...existing fields
  businessId       String?           // plain column like debtId (the entry key is (userId, id)); the service keeps it honest
  businessKind     BusinessKind?
  businessCategory BusinessCategory? // required when businessKind = COST
  @@index([userId, businessId, occurredAt])
}
```
- `Business` goes into `USER_SCOPED_MODELS` in the same change.
- Validation: `businessId` set ⇔ `businessKind` set. `businessCategory` required for COST, null otherwise. The kind decides `type` (section 4); a mismatch is refused with a reason, and on an edit a new kind alone brings its type. A business entry has no personal `categoryId` and no `debtId`. A client can never send `businessId`.
- The business fields join the dedupe hash only when set, so every existing hash stays the same (the same trick `debtId` uses).
- Existing personal entries are untouched.

## 6. Calculations (for any date range)
Days are the person's local days (their timezone setting), as everywhere else.
- **Sales** = Σ SALE
- **Cost of goods** = Σ COST where category ∈ {STOCK, PACKAGING}
- **Operating costs** = Σ COST, other categories (also shown per category)
- **Gross profit** = Sales − Cost of goods
- **Net profit** = Sales − all COST
- **Margin** = Net profit ÷ Sales, as a whole percent rounded toward zero; null when Sales = 0. Worked out in whole numbers (no floating point).
- **Capital in** = Σ CAPITAL_IN, all time
- **Owner withdrawals** = Σ OWNER_DRAW
- **Cash the business should have** = Opening cash + Capital in + Sales − all COST − Owner withdrawals, over ALL business entries (not "since startedOn": changing the start date must never silently drop entries). Shown as an estimate.
- **Earned back** = all-time Net profit, shown as "₦X of ₦Y invested earned back". Below zero shows as ₦0. Hidden when Capital in is 0.
- **Best day / worst day** by Net profit, among days in the period that have a sale or a cost (a day with only capital or a withdrawal has no profit to compare). A tie goes to the earlier day.
- **Daily series**: one row per day in the range (sales, costs, net), zeros included.

The same maths lives in one pure file in the API and a mirror in the web, both tested against one shared fixture, `business-math.v1.json` (byte-identical, checksum-checked), as debts do.

## 7. API (`/v1/business`)
| Method | Path | Purpose |
| --- | --- | --- |
| POST | /v1/business | Turn on: create the business (name, startedOn, openingCashKobo?) |
| GET | /v1/business | Get my business (404 if none) |
| PATCH | /v1/business | Rename, change start date or opening cash, turn off / on (`paused`) |
| GET | /v1/business/summary?from&to | All section 6 numbers + costs by category + daily series |
| GET | /v1/business/entries?from&to&kind | List business entries |
| POST | /v1/business/statements | Make the business PDF for a range and email it to the account's address (same pipeline and daily limit as personal statements) |

- Entries are still created with the existing entry endpoints (`POST /v1/entries`, `POST /v1/entries/sync`), adding `businessKind` and `businessCategory`. The server sets `businessId` from the person's business. A business field from someone with no business is ignored and the entry is saved as personal, never refused.
- `GET /v1/entries` and `GET /v1/entries/changes` return the business fields too, so the phone holds business entries for offline use.
- Every `/v1/business` route answers 404 while the server setting `BUSINESS_MODE` is off. The entry endpoints do not check the setting: they go by whether the person has a business, and while it is off nobody can have one.
- Add all of it to the OpenAPI spec. The web then runs `pnpm api:generate`.

## 8. WhatsApp
Only people who have turned on Business mode in the app get any of this. For everyone else, every message and reply stays exactly as today. WhatsApp never creates a business; it says how to turn it on in the app.

**Logging**
- A prefix makes it business: `b sold 15000`, `biz ingredients 8500`, `b gas 3000`. The prefix is `b` or `biz` followed by a space, at the start. In a voice note, "business" said first counts.
- Mode switch: `business mode` → everything is business until `personal mode`, **or until the end of the day** (local midnight). Every reply in business mode starts with the business name, so nobody forgets they are in it. (Built for every business save in A4; the other replies come with A5.) A debt phrase ("I owe Ada 50k") is still a personal debt in business mode, because a debt is not spending; `b ...` never is.
- Capital: `put 50k into the business` → CAPITAL_IN at once. A bare `invested 200k` is **asked first**, because people also invest privately (savings apps); tapping Business saves CAPITAL_IN.
- Withdrawal: `took 10k from business` → OWNER_DRAW at once; `withdrew 5k for myself` is asked first (it could be a cash withdrawal at a POS). Either way the reply says the money was also added to their personal money (section 3).
- Voice notes follow the same rules: "business" said first counts, a big amount is still confirmed before saving, and a voice note that is asked about is confirmed by the tap. **Receipt photos** are business costs in business mode, filed by what the slip says; outside business mode they are personal as today (a photo has no words to ask about).
- **When to ask.** A message with no prefix, outside business mode, that has business words in it ("sold", "customers", "stock", "ingredients", "for the shop", "invested", "withdrew") is asked about with buttons: [Business] [Personal]. Typing "business" or "personal" answers too. Nothing is saved until the person answers. Naming the business in passing ("gave my sister 5k for her business") is asked too; money put in or taken out that names the business is business at once. The answer is remembered for 10 minutes, for messages that would otherwise be asked. A message with no business words is personal, as today, so nobody is asked about every "bus 300", even right after tapping Business.

**Replies**
- `Saved to Ike's Kitchen · Sale ₦15,000 · Today` + [Undo] [Today's sales] [Menu]
- `Saved to Ike's Kitchen · Stock ₦8,500 · Today`
- Every new line is written in English and Pidgin. Pidgin needs a native speaker's review before launch.

**Questions**
- `business today` / `how did we do today?` → Sales, costs, net profit for today.
- `business this week` / `business this month`.
- `business statement this month` / `last month` → PDF in the chat and by email. The business must be named: a plain `statement` is the spending statement, even in business mode. (Built in A6.)
- `how much have I invested?` → Capital in, cash the business should have, earned back.

**Menu**: the menu list already has 10 rows, which is WhatsApp's limit. For business users only, the "Undo last entry" row becomes **"My business"** (undo is still offered after every save, typing UNDO still works, and the business list has an Undo row). "My business" opens a second list: Log a sale, Log a cost, Put money in, Take money out, Business today, This week, This month, Money put in, Business mode on/off, Undo last entry. Business statement joins it with the PDF (A6), in place of This week.

## 9. Web app
- **Settings:** "I run a business" → name, start date, and optionally "cash the business has now". Turning it off hides the business screens and keeps the data. Turning it on again shows everything back.
- **Switching:** the business has its own screens under `/app/business` (Business home and Report). For business users only, the header shows `Personal | Business`, which moves between Home and Business home. The web app has no Redux store, so the choice is the page you are on, not a stored setting.
- **Add sheet:** opened from the Business screens, it shows tabs Sale / Cost / Capital / Withdraw. Cost shows category tiles. The parser preview works the same way.
- **Business home:**
  - Hero: Net profit this month (green if ≥ 0, plain red text if < 0, never shaming)
  - Cards: Sales, Costs, Margin
  - "Capital in ₦X · earned back ₦Y"
  - Costs by category (bars)
  - Daily profit chart (last 30 days). The chart library loads on the business screens only, never on Home.
  - Recent business entries
- **Report screen:** pick a range, see the full section 6 breakdown, download the PDF.
- **Offline:** business entries are logged, kept and shown with no signal, through the same outbox. The phone works out the business numbers itself (the mirrored maths), as it does for debts.
- **Personal screens on the phone** (Home, Activity, Insights, budgets, debts) leave business entries out, exactly as the API does.
- Every screen gets `loading.tsx` and `error.tsx`. All copy goes in `lib/messages`. Design tokens from `DESIGN.md` only.

## 10. Statements
- Business PDF: name, period, Sales, Cost of goods, Gross profit, Operating costs by category, Net profit, Margin, Capital in, Withdrawals, Cash the business should have, entry list. Same branding as the personal statement. The totals must match the summary endpoint for the same range.
- Month end: people with at least one business entry that month get the business PDF **attached to the same monthly email** as their personal statement, not a second email. (The email service allows 100 emails a day and 3,000 a month on the free plan, shared with sign-in links.) Someone with business entries but no personal ones that month gets the email with the business PDF only.
- "Stop these emails" stops both.

## 11. Copy (start; put in `lib/messages` and the API's replies)
- Empty business home: "Log your first sale or cost to see how the business is doing."
- Loss month: "Costs were higher than sales this month. Here's where it went."
- Capital explainer: "Capital is your own money you put into the business. It isn't profit."
- Cash estimate: "Worked out from what you logged. It isn't a bank balance."
- Turning off: "Business screens are hidden. Your business entries are kept, and come back when you turn it on."

## 12. Privacy and terms
- The privacy notice gets a short line: what is kept for a business (its name, start date, opening cash, and which entries are business ones), why (to show business numbers; Contract), and that it goes with the account.
- "Download everything" includes the business and the business fields on entries. Deleting the account deletes the business.
- The terms say business numbers are a record of what was logged, not accounting or tax advice.

## 13. Security
- `Business` is user-scoped (`forUser`), and `businessId` comes only from the server.
- Tests that fail if the rules are broken, proven by breaking the code on purpose: one person's business, summary, entries or statement can never be read or written by another; a `businessId` sent by a client is ignored; a WhatsApp business question answers only from the sender's own business.
- The new endpoints are added to the security review list, and the security tester checks them once they are on the test server.

## 14. Acceptance tests
1. A user without a business sees no business UI, and the WhatsApp replies are unchanged (including `b sold 15000`, saved as personal income as today).
2. Turning on Business mode creates the Business. Turning it off hides the UI and keeps the entries. Turning it on again shows them.
3. `b sold 15000` saves SALE ₦15,000 to the business, and the personal totals don't change.
4. `b ingredients 8500` saves COST with category STOCK. `b rice 30000` saves COST STOCK, not personal Food.
5. `invested 200k` (business user) saves CAPITAL_IN ₦200,000, and it does NOT count as a sale or as profit.
6. `took 10k from business` saves OWNER_DRAW, which lowers the cash estimate but not profit.
7. `business mode` then `gas 3000` saves a business COST (UTILITIES). `personal mode` then `gas 3000` saves a personal spend. Business mode set yesterday is off today.
8. A message with business words and no prefix gets [Business] [Personal] buttons, nothing is saved before the tap, and the choice is saved correctly. `bus 300` from a business user is personal with no question.
9. Summary for a day with sales of ₦45,000, stock ₦20,000, packaging ₦3,000 and transport ₦4,000 gives gross profit ₦22,000, net profit ₦18,000 and margin 40%.
10. Margin is null when sales = 0, with no divide-by-zero.
11. Business entries never appear in personal budgets, safe to spend, insights, the digest, Wrap, the recap, Ask Penny or the personal statement, on the API and on the phone.
12. `business statement this month` returns a PDF whose totals match the summary endpoint.
13. Undo works for business entries the same as for personal ones.
14. Logging works offline in the Business screens and syncs with the correct kind and category.
15. Opening cash ₦50,000 plus capital ₦200,000, sales ₦45,000, costs ₦27,000 and withdrawals ₦10,000 gives a cash estimate of ₦258,000.
16. A business user's menu still has at most 10 rows, and "My business" opens the business list.
17. Person B can never read, change or get a statement of person A's business, through the API or WhatsApp.
18. Deleting an account that has a business succeeds and removes the business.
19. With `BUSINESS_MODE` off, every `/v1/business` route is 404, no business can be created, and so no entry can become a business entry.
20. A month with personal and business entries sends one email with two PDFs.

## 15. Open questions (defaults in brackets; the owner decides before the WhatsApp work)
Answered by the owner on Dec 7 2026:
- Should a withdrawal also count as personal income, for people who live off the business? **Yes.** One message counts it in both places: out of the business, and into the person's own money (section 3).
- Does a business entry count for streaks and reminders? **Yes:** the habit counts, the money does not.
- When does business mode on WhatsApp end? **At local midnight**, or on `personal mode`.
- Should people who already used the personal "Business stock" and "Business sales" categories be offered to move those entries into the business? **Yes, in a later slice, never automatically.**

Not asked yet; the defaults in brackets stand:
- Should a sale on credit (customer pays later) be tracked? [Not in v1.]
- Should equipment be spread over months instead of hitting profit at once? [No, it counts in full on the day, labelled "one-off".]
- Free or paid? [Free during beta.]

## 16. What changed from the first draft, and why
| Change | Why |
| --- | --- |
| LOSS (spoilage) removed from the cost list | With no stock counts, the stock was already counted as a cost when it was bought. Logging the spoilt part again counts it twice and makes profit and the cash estimate wrong. |
| `onDelete: Cascade` on the business's user link | Without it, deleting an account that has a business would fail. |
| Optional opening cash on the business | Most people start logging a business that already has money in it. Without it, the cash estimate starts wrong. |
| Cash estimate and earned back over all entries, not "since startedOn" | Changing the start date would silently drop entries from the totals. |
| Kind decides the entry's type (in/out); business entries have no personal category or debt link | Every entry needs a type, and two category systems on one entry would disagree. |
| `businessId` as a plain column, index on (userId, businessId, occurredAt) | Same reason as `debtId` (the entry key is two columns), and every read is per user. |
| Margin as a whole percent worked out without floating point | Money maths here never uses floats. |
| Server setting `BUSINESS_MODE`, off until the web ships | The API ships first. Without the switch, someone could log business entries on WhatsApp that the current app would show and count as personal. |
| WhatsApp never creates a business | Same reason, and turning it on needs a name and start date, which the app asks for. |
| Ask only when the words point at business | Asking about every message from a business user would make WhatsApp logging slow and tiring. |
| Business mode ends at midnight | Someone who forgets to switch back would file days of personal spending as business. |
| Menu: "Undo last entry" becomes "My business" for business users | The menu already has 10 rows, WhatsApp's limit. Three more rows would break it. |
| `/app/business` pages instead of a Redux switch | The web app has no Redux. A page is simpler, can be linked to, and loads the chart only where it is used. |
| Business numbers worked out on the phone with mirrored maths and a shared fixture | Offline logging is a hard rule. The business home must work with no signal, like debts. |
| Business PDF goes in the same monthly email | The email service allows 100 emails a day and 3,000 a month on the free plan. A second monthly email per business user would hit it. |
| Habit counts business entries | A vendor who logs only business entries should not lose their streak or get "you haven't logged today". |
| Privacy, terms and security sections added | New personal data and new endpoints need them, and a security test is in progress. |
| Acceptance tests 15 to 20 added | To cover opening cash, the menu limit, other people's data, account deletion, the switch and the shared email. |
| Draft 3 (Dec 8 2026): a withdrawal is also personal income, kept as a linked entry the person cannot edit on its own | The owner's answer to section 15. A linked entry means every personal number, on the server and the phone, counts it with no special case, and it can never disagree with the withdrawal. |
| Draft 3: a bare "invested" or "withdrew" is asked, not saved to the business at once | People also invest privately and withdraw cash at a POS; a wrong guess moves money between the two sides. |
| Draft 3: receipts go to the business only in business mode | A photo has no words to ask about, and asking two questions about one slip is too much. |
