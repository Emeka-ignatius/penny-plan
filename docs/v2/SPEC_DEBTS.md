# SPEC_DEBTS.md: My Debts ("Clear my debts")

Status: draft v2.1 (5 Nov 2026). Refined against the code and the CLAUDE.md rules of both repos. Owner decisions recorded in section 17. **API slice 1, the web local-first slice and the web screens (section 16, steps 1 to 3) are built**; **the WhatsApp debt phrases (repay, new debt, borrowed more, UNDO of a created debt) are built in the API (8 Nov 2026)**; **the in-app text box offers a debt for debt phrases, Ask Penny and WhatsApp answer "how much do I owe", the `DEBT_DUE` reminder (generic text, no names setting yet), the weekly digest line and the `FIRST_DEBT_CLEARED` / `DEBT_FREE` badges are built (9 Nov 2026)**; the Wrap slide, the "Show names in reminders" setting and the other languages are not.
Repos: `pennyplan-api` (folder `penny-plan-backend`: NestJS, Prisma, PostgreSQL) and `pennyplan-web` (folder `penny-plan`: Next.js PWA). API ships first, web follows (root CLAUDE.md: one repo at a time).
Owner: Fusco

Strict modules this touches (each needs the change and its reason stated in the PR): `ledger` (an additive `debtId` on entries), `prisma` (additive migration), `offline-sync` (a second store and a second outbox kind), `whatsapp` (one new intent), `ai` (names never reach a model).

---

## 0. What changed from v1 of this spec, and why

| Topic | v1 said | Now | Why (from the code) |
| --- | --- | --- | --- |
| Repayments | A `DebtPayment` table plus a linked `Entry`, kept in sync both ways | **A repayment is an `Entry` with a `debtId`.** No payment table | One record means undo, edit, delete, dedupe, last-write-wins and offline sync already work. Nothing can drift |
| Money type | `BigInt` | `Int` kobo, max ₦20,000,000 | `prisma/CLAUDE.md`: money columns are `Int`; `BigInt` does not serialise to JSON or the OpenAPI client |
| Ids | server `cuid()` plus `clientId` | **client UUID, composite key `(userId, id)`** | Same as entries, so offline create is idempotent by id |
| Status | stored, recomputed by the service | **derived**; only `forgivenAt` is stored | A device offline must show the same status the server would. A stored status can disagree |
| Overpay and duplicate names | server refuses with 409 | **server never refuses**; the screen asks first | A repayment is money that really left. Two devices can both be right while offline. The server cannot reject reality |
| Offline | "same as entries" | A real design: local store, outbox kind, flush order, hydrate (section 8) | The outbox and local store only know entries today |
| Payment in the Add sheet | a new option | no new tab; a chip shown only when open debts exist | The sheet is Type, Speak, Paste alert (DESIGN.md) |
| WhatsApp | confirm with Yes / No buttons | **saved at once with UNDO**, like every other WhatsApp entry, **including creating a debt** (owner decision, section 17) | `whatsapp/CLAUDE.md`: saved at once with UNDO; no button flow exists. The reply says exactly what was saved, and UNDO removes it |
| Ask Penny | tools return debt names to the model | **rules answer debt questions; names never reach a model** | `ai/CLAUDE.md` and the consent text: names are stripped before any model call |
| Reminders | "Tunde: ₦30,000 due in 3 days" | **generic by default**, names only if the person turns that on | A push shows on a locked screen; a creditor's name there is a privacy leak |
| Modals | modals | the design system's **sheets** (bottom sheet, centred panel, right drawer) | DESIGN.md has one pattern for this; it adapts per screen width |
| Wrap | slide | slide, but **not in the shared wrap link**; debts are excluded from tips | The public wrap page is counts only; and a tip must never say "watch your debt repayment" |
| Privacy | "names stay private" | export, account deletion, logs, privacy policy and the user-scope list all covered | `privacy.service.ts` and `USER_SCOPED_MODELS` are explicit lists a new table is silently missing from |
| Category | hidden from the picker | a normal built-in category; locked only while an entry is linked | Simpler, and budgets on it become a free payoff plan (section 6) |

## 1. Why

Most PennyPlan users owe someone: family, a friend, a colleague, a shop, a loan app. They pay in small pieces and lose track. This feature answers three questions at any time, **with no signal**:

1. How much do I owe in total, and to whom?
2. How much have I paid so far?
3. How much is left, and when will I finish?

## 2. Principles (non-negotiable)

- **Non-custodial.** PennyPlan never pays, holds, moves, collects, saves or lends money and never contacts a creditor. It only records. The screen says so once: "PennyPlan only keeps the record. Money stays between you and them." (root CLAUDE.md, hard rule).
- **One record.** A repayment is one entry. It lowers safe-to-spend and the debt at once, and the person types it once.
- **No shame.** Copy talks about clearing and progress ("₦340,000 left"), never "you are in debt", never red warning styling.
- **Private.** Names are visible only to the person: not in a push on a locked screen (by default), not in a shared wrap, not in logs, not in anything sent to a model.
- **Offline first, 3G second.** Every debt screen reads from the device. No debt screen waits on the network.
- **Calm, not clever.** No new dependency, no animation that blocks, nothing that assumes fast hardware (web CLAUDE.md).
- **Words.** All text comes from `lib/messages`; never show kobo; buttons at least 48 px with a visible busy state; "saved on your phone" is a good state.

## 3. Scope

### v1
- Debts the person owes (`I_OWE`). Add, edit, borrowed more, forgive, delete.
- Record, edit and undo a repayment (through the normal entry screens).
- Summary (owed, paid, left) and per-person progress. All offline.
- Natural-language repayment in the app (type, speak) and on WhatsApp.
- Due-date reminders, a weekly line, a Monthly Wrap slide, two badges.
- Debt questions answered by Ask Penny and on WhatsApp.

### v2 (schema ready now)
- Money owed to the person (`OWED_TO_ME`): a repayment is then an `INCOME` entry with the same `debtId`. Nothing else changes.
- Payoff plan (section 6 explains what v1 already gives for free).
- Interest tracking for loan apps.

### Out of scope
Paying creditors, payment links, messaging creditors, reading bank data, credit scoring, recommending a loan or a lender.

## 4. Data model (additive migration)

```prisma
enum DebtDirection {
  I_OWE
  OWED_TO_ME // v2; no UI in v1
}

/// A debt. Money is integer kobo. Status and "remaining" are NEVER stored: they are worked out (section 5).
model Debt {
  id              String        // client-generated UUID
  userId          String
  direction       DebtDirection @default(I_OWE)
  personName      String        // "Tunde", "Mama Nkechi shop", "FairMoney"; 2 to 40 characters
  initialKobo     Int           // the amount first owed; "borrowed more" rows add to it
  dueOn           DateTime?     @db.Date // a local calendar date
  note            String?
  forgivenAt      DateTime?     // the only stored part of the status
  celebratedAt    DateTime?     // the "cleared" moment was shown; stops a second showing on another device
  clientUpdatedAt DateTime      // drives last-write-wins, like entries
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  deletedAt       DateTime?

  user      User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  increases DebtIncrease[]

  @@id([userId, id])
  @@index([userId, deletedAt])
  @@map("debts")
}

/// "Borrowed ₦20,000 more on 3 Nov". Append-only, so two devices adding at once both count.
model DebtIncrease {
  id              String
  userId          String
  debtId          String
  amountKobo      Int
  addedOn         DateTime @db.Date
  note            String?
  clientUpdatedAt DateTime
  createdAt       DateTime @default(now())
  deletedAt       DateTime? // an undo is a tombstone, as for entries

  debt Debt @relation(fields: [userId, debtId], references: [userId, id], onDelete: Cascade)

  @@id([userId, id])
  @@index([userId, debtId])
  @@map("debt_increases")
}
```

And on `Entry`: a nullable `debtId String?` with `@@index([userId, debtId])`. It is a **plain column with no database foreign key**: the entry key is `(userId, id)`, so a `SetNull` foreign key would try to clear `userId` too. The service keeps the link honest (section 6) and a test proves it.

Same change, same PR:
- Add `Debt` and `DebtIncrease` to `USER_SCOPED_MODELS` (fails closed otherwise) and extend its unit test.
- Add the built-in category `debt_repayment` ("Debt repayment", kind EXPENSE, icon `hand-coins`) to `DEFAULT_CATEGORIES` with `since: 'category_debt_repayment'`, generate its additive migration with `scripts/generate-category-seed.ts`, and keep the drift test green. Never change the key afterwards.
- Add `DEBT_DUE` to `NotificationType` (additive enum value, like `MONTHLY_RECAP`) and `FIRST_DEBT_CLEARED` and `DEBT_FREE` to `BADGE_KEYS`, **in the slice that uses them** (step 5), so nothing ships unused or untested.

Limits: person name 2 to 40 characters, trimmed; amounts whole kobo, more than 0, at most the entry maximum (`MAX_AMOUNT_KOBO` = ₦20,000,000) for the debt's total as well; at most 200 debts per person (open, cleared and forgiven together, the same number the list endpoint returns in one call).

## 5. The rules, as pure functions (one file, tested to the kobo)

`src/modules/debts/debt-math.ts` in the API, mirrored in the web repo as `lib/debts/debt-math.ts`. The repos cannot import each other, so both are tested against one fixture, `debt-math.v1.json`, byte-identical in both repos and checksum-verified in CI (the same parity rule as `phrases.v1.json`). Never edit a published fixture; add `v2`.

```
totalKobo      = initialKobo + sum(increases not deleted)
paidKobo       = sum(entries where debtId = this debt and not deleted)   // EXPENSE for I_OWE, INCOME for OWED_TO_ME
remainingKobo  = max(0, totalKobo - paidKobo)
overpaidKobo   = max(0, paidKobo - totalKobo)
status         = forgivenAt ? FORGIVEN : remainingKobo = 0 ? CLEARED : OPEN
clearedOn      = the date of the repayment that first took the running total to totalKobo, or null if it is open again
```

- Undo, a smaller edited amount, or "borrowed more" reopens a cleared debt automatically. No code path writes a status.
- A forgiven debt stays forgiven until the person reopens it (clears `forgivenAt`).
- Display clamps at 0. An overpayment shows a quiet note ("₦5,000 more than owed"), never an alarm.
- **The summary card** (`summarise`): Owed, Paid and Left cover the **open** debts, so a cleared debt moves to the Cleared list instead of quietly shrinking the numbers the person is working on. A forgiven debt is never counted as paid. Cleared and forgiven debts are only counted.

## 6. Link to entries, safe-to-spend and budgets

Recording a repayment writes **one entry**: `type` EXPENSE, `categoryId` `cat_debt_repayment`, `debtId`, `amountKobo`, `occurredAt`, `accountId` (the money channel, if chosen), `counterparty` = the person's name at that moment (so Activity search by name works with no join), `note` = only what the person typed. It uses the existing outbox and `POST /v1/entries/sync`.

Consequences, all by construction:
- **Safe-to-spend** (`budgets/safe-to-spend.ts` subtracts all spending in the period) drops by the amount. No special maths.
- **Edit, delete and undo** from Activity, from the debt screen or from WhatsApp UNDO are the ordinary entry operations. The debt follows because it is computed from the entries. There is no second record to keep in step.
- **Server rule (never reject):** an entry with a `debtId` that does not exist, is deleted, or points at a debt of the other direction is **saved unlinked** (the money really left). It is never refused.
- **Entry rule:** while an entry has a `debtId`, the server keeps its category as `debt_repayment`, and Activity shows the category locked with the line "Part of a debt payment. Open the debt to change it."
- **Deleting a debt** (a tombstone from the device): the server clears `debtId` on its entries. The sheet asks "Keep the payments in your spending?" Default Yes. If No, the device also queues ordinary deletions for those entries.
- **Borrowing is not income.** Adding a debt creates no entry. The copy says so on the add sheet: "This does not change what you spent." If the person wants the money as income they log it themselves (v2 may offer it).
- **Budgets:** `debt_repayment` is a normal category, so a person can set a weekly or monthly limit on it. **That is the v1 payoff plan**: "I will clear ₦20,000 a month" is just a category budget, shown on the debts page as "Planned this month: ₦20,000 · Paid ₦12,000". It is excluded from `OVERSPENDING_ALERT` (paying more than planned is good news) and from the "keep it in view" tip.
- **Home's daily number:** a large repayment can push the day well below zero, which feels like a scolding. Show the split calmly in the Home hint: "₦20,000 of today went to debts."
- **Dedupe:** `computeDedupeHash` only flags near-duplicates. Add `debtId` to its input so two ₦5,000 repayments to different people in the same minute are never flagged.

## 7. API (`pennyplan-api`, module `debts`, STRICT)

All routes under `/v1`, behind the auth guard, scoped through `PrismaService.forUser()`. Errors leave as `{ code, message, details }`. Only two new routes, because writes go through sync and repayments are entries.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/v1/debts` | Every non-deleted debt with its increases and the computed `totalKobo`, `paidKobo`, `remainingKobo`, `overpaidKobo`, `status`, `clearedOn`. For hydrating a new device. At most 200 rows, no paging needed |
| POST | `/v1/debts/sync` | Batch of up to 200 changes (a debt or an increase, each with a `clientUpdatedAt`, an optional `deleted`). One result per item, in order: `created`, `updated`, `unchanged`, `stale` (the server kept a newer edit; it returns the server's version) or `rejected` (with a reason). Idempotent by id; last write wins; a repeat is `unchanged` |

`Entry` changes (additive, optional): `debtId` on create, update, sync and response. No route is removed or changed otherwise.

Server-side consumers (WhatsApp, the digest, the wrap, reminders, Ask Penny) call the debts service directly, which calls `debt-math.ts`. There is no HTTP call between modules.

Rejections that remain: malformed input, amounts out of range, name length, more than 100 open debts. Never rejected: overpayment, duplicate names, a missing debt on an entry.

## 8. Offline and 3G (the design that makes both true)

### On the device (`lib/offline-sync`, STRICT: state this change and its reason in the PR)
- **Dexie version 2**, additive, carrying every existing row forward: new stores `debts` and `debtIncreases`; `entries` gains an indexed optional `debtId`; a second queue table `debtOutbox` with the same shape and rules as the entry outbox (status `pending` or `rejected`, attempts, error; an item leaves **only** after the server acknowledges it; never dropped silently).
- **Flush order is debts first, then entries**, inside the existing single lock (`pennyplan-sync`). A repayment is always created after its debt, so by the time its entry reaches the server the debt is there and the link holds. A debt that is deleted while its entries are queued is handled by the server rule in section 6.
- **Everything reads locally.** The summary, the list, the progress bars and "left after this payment" are computed from IndexedDB by `debt-math.ts`. The page opens in the same instant offline as online.
- **Recording a repayment offline** is the existing `createEntry` with a `debtId`: one all-or-nothing local write plus one outbox item. The undo toast is the existing `removeEntry` / `restoreEntry`.
- **Hydrate:** when the local store is empty (new device, reinstall) one `GET /v1/debts` fills it; entries hydrate as they do now.
- **Conflicts:** last write wins on a debt's fields; increases are append-only; two devices can both add the same person while offline. Nothing is lost, and the screen offers "Merge" (moves one debt's entries and increases into the other with ordinary edits).
- **Shared with Ajo:** `SPEC_AJO.md` also needs offline records. Build the new store and queue as "one additive store plus one queue per feature, flushed in a fixed order", so groups add theirs without redesign.

### Weight on the wire and on the phone (3G, 2 GB RAM Android)
- A debt row is about 200 bytes. Fifty debts with histories is under 20 KB. Sync batches are small; a repayment is an ordinary entry, so it adds no new request on the happy path.
- **No new dependency.** Name matching is a short prefix and edit-distance routine (about 40 lines), not a library. Progress bars are plain elements. The celebration is the existing Penny SVG with one CSS transition, no motion library, and it respects "reduce motion".
- **Bundle:** the debts page and its sheets are a lazy route chunk. Home only imports the one-line "Debts: ₦340,000 left" component (it reads the local store and renders nothing when there are no open debts). Proposed targets, to confirm against the current bundle report before building: Home first load grows by no more than 2 KB gzipped; the debts chunk loads only on that route and stays under 30 KB gzipped. Check the bundle before and after, per the web standards.
- **No spinners that block.** Lists show immediately from the device; a sync badge says "saved on your phone" when pending.
- **Reminders and the weekly line** are computed on the server and sent through the existing queue, never inside a request.

## 9. Natural-language logging

The API's parser is authoritative; the web copy is a light preview that may decline but must never disagree (web CLAUDE.md). Both are deterministic, rules first. **No debt phrase ever goes to a model**, and debt names are never in anything sent to one.

- `ParseContext` gains an optional `debts: { id, name, remainingKobo }[]` (open debts). With none, the parser behaves exactly as today, so `phrases.v1.json` results do not change. New behaviour is covered by a **new** fixture, `debts.v1.json` (English and Pidgin phrases, byte-identical in both repos, checksum-verified). Never edit `phrases.v1.json`.
- `ParsedCapture` gains an optional `debt`: `{ kind: 'REPAYMENT', debtId, name, remainingAfterKobo }`, or `{ kind: 'NEW_DEBT', name, amountKobo }`, or `{ kind: 'CLEAR', debtId }`, or `{ kind: 'CHOOSE', candidates: [...] }`.

Triggers (case-insensitive, English and Pidgin), for example: `paid tunde 20k`, `pay tunde 20000`, `I don pay Tunde 20k`, `I pay Ada 3k from wetin I owe`; `owe tunde 50k`, `I dey owe Tunde 50k`, `borrowed 50k from tunde`; `tunde cleared`, `I don finish pay Tunde`.

Matching: normalise, then exact, prefix, or edit distance up to 2 against open debts.
- **One match, in the app:** the check card reads "Payment to Tunde · ₦20,000 · ₦30,000 left after this" with Save and Edit. Nothing saves without the card.
- **Several matches:** chips to choose.
- **No match:** an ordinary spend, plus a small "Is this paying back a debt?" with "Add the debt".
- **"owe / borrowed" phrases are never logged as spending.** In the app they open the check card "Add a debt?". This matters because "a message with an amount is always an entry".
- **"Tunde cleared"** proposes the full remaining amount on the check card (app only).

### WhatsApp (STRICT module; state the change)
Everything is **saved at once with UNDO**, like every other WhatsApp entry, and the reply says exactly what was saved. There is no pending conversation state and no button flow. Debt phrases are read by the same deterministic rules, never by a model.
- **Repayment** (`paid tunde 20k`): when exactly one open debt matches **and an amount is given**, the entry is saved with its `debtId`. Reply: "Saved: paid Tunde ₦20,000 · ₦30,000 left. Reply UNDO to take it back." UNDO removes the entry and the debt follows.
- **New debt** (`I owe Tunde 50k`, `I dey owe Tunde 50k`, `borrowed 50k from Tunde` when no open debt has that name): a debt is created. Reply: "Saved: you owe Tunde ₦50,000. This does not change what you spent. Reply UNDO to remove it." UNDO deletes the debt (a tombstone). `whatsapp_messages` already records what UNDO removes; it learns that a message can have made a debt.
- **Borrowed more** (`borrowed 50k from Tunde` when exactly one open debt has that name): adds an increase to that debt. Reply: "Saved: ₦50,000 added to what you owe Tunde · ₦80,000 left. Reply UNDO to remove it."
- **An "owe" phrase for a name that is already an open debt** (`I owe Tunde 50k` when Tunde is open) is **not** saved, because it could be a restatement. Reply: "You already owe Tunde ₦30,000. If you borrowed more, say 'borrowed 50k from Tunde'."
- **Several matches, or no match for a repayment:** saved as a normal spend. Built: the one line is added only for SEVERAL matches; with no match nothing is added, so "paid rent 50k" is not nagged about debts.
- **"cleared" phrases** (`Tunde cleared`) need an amount on WhatsApp; the full-remaining shortcut is in the app only, behind the check card.
- Safeguards against a phantom debt: a clear trigger word plus a name plus an amount are all required; the reply repeats all three; UNDO works for 10 minutes like entries; at most 200 debts apply; and a name that fuzzy-matches an existing debt never creates a second one by chat.
- Questions like "how much I owe" are answered by the existing rules in `questions.ts` (section 12).

## 10. Screens (web, the design system's sheets, never wide forms)

**Names for the person:** the feature is "My Debts"; on Budgets it appears as the section "Clear my debts"; in Pidgin "Wetin I dey owe".

### Entry points
- **Budgets page:** a "Clear my debts" card under the budgets list. With no debts: one calm line, "Owe someone? Track it here.", and an Add button.
- **Home:** only when open debts exist, one quiet row under safe-to-spend, "Debts: ₦340,000 left", that opens the page. It is a link, not a second headline number.
- **Add (+) sheet:** no new tab. When the person has open debts, a chip under the form reads "Paying back a debt?" and opens the Record payment sheet.

### `/app/budgets/debts`
- **Summary card:** Owed ₦500,000 · Paid ₦160,000 · Left ₦340,000, one progress bar, "4 people · 1 cleared this week", and the planned line from section 6 when a limit exists on the category.
- **Open debts**, sorted by due date, then smallest remaining. Each row: name, mini progress, "₦30,000 left of ₦50,000", the due date if set ("Due in 5 days"), a **Pay** button (48 px).
- **Collapsed:** "Cleared" and "Forgiven".
- **Tapping a row** opens a history sheet: repayments (each is an entry; tapping one opens the normal entry editor) and increases in date order, plus Edit, Borrowed more, Forgive, Delete, and Merge when a same-name debt exists.
- A one-line note at the top: "PennyPlan only keeps the record. Money stays between you and them."

### Sheets
- **Add debt:** who, how much, due date (optional), note (optional). If an open debt has the same name: "You already owe Tunde. Add to it?" with "Add to it" (an increase) and "Keep separate".
- **Record payment:** amount (empty, with a "Pay all ₦30,000" chip), date (Today, Yesterday, Pick), channel, note. If the amount is above what is left: "Only ₦15,000 left. Record ₦15,000?" with "Record ₦15,000" and "Record ₦20,000 anyway". Never silent either way.
- **Delete debt:** "Keep the payments in your spending?" Default Yes.
- **Forgive:** "Close this debt? ₦30,000 will be marked as forgiven, not paid." Forgiven gets a calm confirmation and **no** celebration.
- Unsaved input asks "Discard?" before a sheet closes; a failed save keeps the boxes filled (web CLAUDE.md).

### Moments
- **Debt cleared:** a Penny celebration, "Tunde: cleared. ₦50,000 paid back.", shown once per debt (`celebratedAt`, synced so it does not replay on a second device).
- **All debts cleared:** a bigger moment and the `DEBT_FREE` badge.

## 11. Notifications, the weekly line, the Wrap and badges

- **Due-date reminder** (`DEBT_DUE`): 3 days before and on the day, at the person's usual logging time; respects quiet hours and per-type settings; at most one per debt per day (idempotency key `debt-due:{debtId}:{date}`, like the other notification types). **Default text has no name and no amount:** "A debt payment is due soon. Open PennyPlan." A setting, "Show names in reminders", is off by default. Channels follow the person's choices; WhatsApp only if they already opted in to WhatsApp reminders (those cost money).
- **Weekly digest** (pure function, `EN` and `PCM` only today): add an optional `debts` input and one extra line after the usual summary, pattern and tip, so the "one of each" structure stays: "You paid back ₦60,000 this week. ₦340,000 left across 4 people." No names. Skipped when there are no debts.
- **Monthly Wrap:** a "debts" card entry (`paidKobo`, `clearedCount`, `leftKobo`) in the stored card, a slide in the story only when `paidKobo > 0`, never a "you still owe" slide on its own. **The public share card stays counts-of-showing-up only; debts are excluded from it** and from the preview image. `debt_repayment` is excluded from the "top category" tip and from "keep it in view".
- **Badges:** `FIRST_DEBT_CLEARED` and `DEBT_FREE`, earned from the computed data like the other milestones, with copy about showing up, never about the amount.

## 12. Ask Penny and WhatsApp questions

Debt questions are answered by **rules**, over the person's own data, the same way WhatsApp questions already are (`questions.ts`): no model, so no names can reach one.
- "How much I still owe?" "How much I don pay Tunde?" "Who I never pay this month?"
- "When I go finish pay Ada if I pay 10k every week?": remaining divided by the weekly amount, rounded up to whole weeks, answered with a date.
- Check whether the in-app assistant already tries the rules before the model; if not, route debt questions to the rules first. If a model is ever asked about debts, names are replaced by placeholders before the call and put back afterwards (`ai/pii.ts`), and that needs its own test.
- Penny never recommends taking a loan, a lender, or which creditor to pay or skip.

## 13. Copy and languages

New copy area `debts` in `lib/messages/copy.ts` (English is the source, extracted with `pnpm i18n:extract`), through the language system (`useCopy`). The jargon and blame tests apply: no "kobo", "invalid", "wrong", "failed", "error". The key list from v1 stands (`debts.title`, `emptyHint`, `add`, `owed`, `paid`, `left`, `rowLeft`, `pay`, `payAll`, `who`, `howMuch`, `dueDate`, `borrowedMore`, `forgive`, `overpay`, `exists`, `cleared`, `allCleared`, `weekly`, `due`, `homeLine`) plus: `remindNoNames`, `overpaidNote`, `plannedLine`, `partOfDebt`, `recordOnly`, `borrowNotIncome`, `merge`, `whatsappSaved`, `whatsappDebtHint`.

- The Pidgin lines in v1 are the owner's own; they go in as `reviewed` once they pass the automatic checks.
- Igbo, Yoruba and Hausa lines are written as `draft` and reviewed by the owner, the same workflow as the rest of the language system. Nothing shows until reviewed.
- **Glossary (agreed 7 Nov 2026, enforced in `glossary.json` `terms`):** debt = Hausa **bashi**, Igbo **ụgwọ**, Yoruba **gbèsè**.

  | | Hausa | Igbo | Yoruba |
  | --- | --- | --- | --- |
  | I owe Tunde | Ina da bashin Tunde | M ji Tunde ụgwọ | Mo jẹ Túndé ní gbèsè |
  | I owe Tunde ₦50k | Tunde yana bina ₦50,000 | M ji Tunde ₦50,000 | Mo jẹ Túndé ₦50,000 |
  | Pay back | biya bashi | kwụọ ụgwọ | san gbèsè |
  | I've finished paying | Na gama biyan bashi | Akwụchaala m ụgwọ | Mo ti san gbèsè tán |
  | Borrow | ranta / ci bashi | gbaziri ego | yá owó |
  | Section title ("Clear my debts") | Bashin da nake biya | Ụgwọ m ji | Gbèsè tí mò ń san |

  Rules from the owner that no script can check:
  - **Hausa "bin" is the creditor's verb.** "Tunde yana bina" means I owe Tunde; "Ina bin Tunde" means Tunde owes me. Get the direction right, especially for "owed to me" (v2) and for the parser's Hausa phrases.
  - **Igbo "ụgwọ" also means a fee or payment** (we already use "Ụgwọ ụgbọ" for bus fare). On debt screens prefer "ụgwọ m ji" ("the debt I owe") so it is never confused.
  - **No "debtor" words** (Yoruba "onígbèsè", Hausa "mai bashi"). They read as a label and break the no-shame rule. Phrase it around the person: "Tunde: ₦30,000 left".
  - "Debt repayment" (the category) follows these words.
- The reminder text on a lock screen avoids the word "debt" in every language until the person turns names on.

## 14. Privacy and data rights

- **Privacy policy:** add a "Debts" bullet: the names of people you owe are stored with your account, visible only to you, deleted with your account, included in your export, never shared, never shown in a shared wrap, never sent to an AI service.
- **Export:** add `debts` and `debtIncreases` to the JSON export in `privacy.service.ts`; repayments are already entries (the `counterparty` column carries the name). The CSV needs no change.
- **Account deletion:** `Debt` and `DebtIncrease` cascade from `User`. Add them to the db-spec harness so a deletion test fails if one is ever missed.
- **Logs and error reports:** add `personName` and `counterparty` to any redaction list; never log request bodies of debt sync; no debt names or amounts in analytics events.
- **Cross-user access** is the key security test (ledger rule): user B cannot read, sync into or link an entry to user A's debt.

## 15. Acceptance criteria

1. Adding a ₦50,000 debt to Tunde shows Owed ₦50,000, Paid ₦0, Left ₦50,000, and creates **no** entry.
2. Recording ₦20,000 creates one `EXPENSE` entry in `debt_repayment` with the debt id, lowers safe-to-spend by ₦20,000, and shows Left ₦30,000.
3. Undo (toast or WhatsApp UNDO) removes that entry and restores Left ₦50,000, with no second record to repair.
4. Editing the entry's amount or date, or deleting it from Activity, changes the debt the same way.
5. With no signal, a person can add a debt, record a repayment, and see the correct totals; after reconnecting each appears **exactly once** on the server and on a second device.
6. **Two devices** each add "Tunde" while offline: both sync, neither is lost, and the screen offers Merge.
7. A repayment above what is left asks first; if the person records it anyway, it saves and the debt shows a quiet "more than owed" note. The server never refuses it.
8. A repayment synced for a debt another device deleted is saved as ordinary spending, unlinked, never refused.
9. When remaining reaches 0 the status reads CLEARED and the celebration shows once, across devices.
10. "Borrowed more" ₦10,000 on a cleared debt reopens it with Left ₦10,000. Forgiving closes it with no entry and no "paid" count, and no celebration.
11. "paid tunde 20k" typed or spoken in the app shows the check card and saves only after Save. On WhatsApp with one match it saves at once with UNDO. "owe tunde 50k" is **never** saved as spending on any channel: in the app it opens the "Add a debt?" card, on WhatsApp it creates the debt at once with UNDO (or asks for "borrowed" when that name is already open).
12. `phrases.v1.json` results are identical before and after the change; `debts.v1.json` and `debt-math.v1.json` pass in both repos with matching checksums.
13. Reminders, push, email and WhatsApp carry no creditor name by default.
14. The shared Wrap link and its preview image contain no debt information.
15. Export includes debts; deleting an account removes them; user B cannot touch user A's debts (tests that fail if the rule is broken on purpose).
16. Debt questions are answered without any model call, and no debt name appears in any request to a model.
17. Home first-load JS grows by no more than the agreed budget (section 8); the debts page works on a throttled 3G profile and with the network off.
18. All copy exists in English and Pidgin; Igbo, Yoruba and Hausa stay English until the owner reviews them.

## 16. Build order (API first, one repo at a time)

1. **API:** migration (debts, increases, `Entry.debtId`, `debt_repayment` category, `DEBT_DUE`, badge keys); user-scope list; `debt-math.ts` with its fixture and tests (criteria 1 to 4, 7 to 10); `GET /v1/debts` and `POST /v1/debts/sync`; entries accept and enforce `debtId`; privacy export and deletion; cross-user tests; OpenAPI.
2. **Web, local first (built 7 Nov 2026):** Dexie v2 migration with an old-database test, the debt outbox and flush order, `debt-math.ts` parity, queries and hydrate. In `lib/offline-sync` (`debts.ts`, `sync.ts`, `db.ts`), `lib/debts`, `lib/queries/debts.ts` and the `useLocalDebts` hook; 94 offline tests; the debt sync path adds about 0.45 KB gzipped (esbuild measure of the sync module).
3. **Web, screens (built 7 Nov 2026):** the Budgets "Clear my debts" card, `/app/budgets/debts` (summary, open list, collapsed Cleared and Forgiven), the add, payment and history sheets (edit, borrowed more, forgive and reopen, delete with the keep-payments choice), the Penny "cleared" moment (once per debt, synced), the Home row with the "went to debts" line, the Add-sheet "Paying back a debt?" chip, and the Activity lock note. English copy in `lib/messages/debts-copy.ts` (a language area; 94 lines). Every entry point is a lazy chunk. **Not in this step:** Merge for two debts with the same name, the tour line, and the Pidgin, Igbo, Yoruba and Hausa lines (the screens read English until those are written and reviewed). Bundle: Home first load 208 kB (207 before the screens), the new route 8.9 kB of its own code.
4. **Parser and WhatsApp:** `debts.v1.json`, parser changes in both repos, WhatsApp repayment, new-debt and borrowed-more intents, and UNDO for a created debt.
5. **Reminders, digest line, Wrap slide, badges.**
6. **Questions:** the debt rules for Ask Penny and WhatsApp.
7. **Languages:** copy, owner-reviewed Pidgin, drafts for Igbo, Yoruba and Hausa, glossary term.
8. **QA** against section 15, including a throttled 3G run and airplane mode.

## 17. Decisions for the owner

| # | Question | Decision (5 Nov 2026) |
| --- | --- | --- |
| 1 | Repayments count against safe-to-spend (they are real money out) | **Yes.** Show "₦20,000 of today went to debts" so a big payment never reads as overspending |
| 2 | Names in reminders | **Off by default**, one setting to turn on |
| 3 | Is "My Debts" free or premium | **Free for now** |
| 4 | Create a debt by WhatsApp in v1 | **Yes, include it** (my recommendation was to leave it out). Designed in section 9: saved at once with UNDO, with safeguards |
| 5 | The Igbo, Yoruba and Hausa words for "debt" and "owe" | **Agreed 7 Nov 2026.** Debt = bashi (Hausa), ụgwọ (Igbo), gbèsè (Yoruba); phrases, section titles and three usage warnings are in section 13. "debt" is now an enforced glossary term |
| 6 | `OWED_TO_ME` in the enum now | My recommendation stands (yes): with entries as repayments, v2 needs no schema change. It is already in the migration and has no v1 UI |
| 7 | v2 "set aside" amount that lowers safe-to-spend | Raise at PRD review first. It must be a planning number, never described as saving or holding money (non-custodial rule). Section 6's category budget already covers most of it |

## 18. Analytics

The app has no custom event layer today (only what the root layout loads). If one is added, these events carry **no names and no amounts**: `debt_created`, `debt_repayment_recorded` (source: app, voice, whatsapp), `debt_cleared`, `debt_forgiven`, `debt_overpay_prompted`, `debt_parser_no_match`. Until then, treat this section as optional.
