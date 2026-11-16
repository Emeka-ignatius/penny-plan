# Bugs: WhatsApp voice notes are misread (multiple items, debts, amounts)

Repo: `pennyplan-api` (WhatsApp voice note → transcription → parser)

- **Case 1:** a voice note with several items saves only one, in the wrong category. Reported 13 Nov 2026, 11:31 pm, by a closed-beta user.
- **Case 2:** a voice note about a debt is saved as a spend, with wrong amounts. Found 15 Nov 2026, 11:22 to 11:25 am (see below).

---

# Case 1: several items in one voice note

## What the user sent (voice note, transcript)
> "So this morning I bought bread, eggs, pepper and onions. The bread for ₦1,500, the eggs for ₦1,000, the pepper for ₦1,000 and the onions for ₦500. It's supposed to be for my breakfast, so these are the things I bought. Help me analyse them and add them to the list of things I'm spending on. It's food."

(The raw speech-to-text may read "pepe" for pepper and "ask them to the list" for "add them to the list". Check the stored transcript.)

## What PennyPlan replied
> Saved ₦1,500 · Family support · Today

## Expected
Four entries, all Food, note "breakfast", total ₦4,000, with one reply:
> Saved 4 items · Food · ₦4,000
> Bread ₦1,500 · Eggs ₦1,000 · Pepper ₦1,000 · Onions ₦500
> Reply UNDO within 10 minutes to remove them.

## Bugs
1. **Only the first amount was saved.** The parser returns a single entry, so ₦1,000 + ₦1,000 + ₦500 were dropped silently.
2. **Wrong category.** The user said "it's food", but it was saved as Family support. The likely triggers are phrases like "help me…" or "for my…" being matched to family or support keywords. An explicit category the user states should always win over a guessed one.
3. **Silent data loss.** The reply didn't tell the user that 3 items were ignored, so they'd never know.

## Fix
1. **Multi-item extraction.** The parser (AI or rules) returns an array of `{item, amountKobo, category?, note?}`.
   - Prompt or schema: "Return every separate purchase with its own amount. Do not sum unless the user gives only a total."
   - Validate it: if the transcript contains N distinct amounts and the result has fewer than N items, re-ask once or fall back to a rules split ("X for N" pairs).
2. **Category priority.**
   1. A category the user states explicitly ("it's food", "for transport").
   2. Item keywords (bread, eggs, pepper, onions → Food).
   3. The AI guess.
   - Phrases like "help me", "for my", "please" must never map to Family support. Family support needs explicit signals: "gave mama", "sent to my brother", "for my sister's school".
3. **A shared note.** "For my breakfast" becomes `note: "breakfast"` on every item.
4. **Batch save and undo.**
   - Save all items in one transaction under a `batchId`.
   - UNDO removes the whole batch.
   - The reply lists every item and the total.
5. **A safety net.** If the total confidence is low or the item count is uncertain, reply with a check card instead of saving: "I heard 4 items, ₦4,000, Food. Save? (Yes / Edit)".
6. **Same logic everywhere.** The in-app Speak and Type paths should use the same multi-item logic, e.g. "bread 1500 eggs 1000".

## Acceptance tests
1. The voice note above gives 4 Food entries totalling ₦4,000, with one reply listing them all.
2. Typing "bread 1500, eggs 1000, pepper 1000, onions 500" gives the same result.
3. "Bought foodstuff, 4000 total" gives 1 entry of ₦4,000 (no invented split).
4. "Help me log bus 300" gives Transport ₦300, not Family support.
5. "Gave mama 5k" gives Family support ₦5,000.
6. UNDO after a 4-item save removes all 4.
7. "It's food" at the end overrides any keyword-based guess.

---

# Case 2: a debt voice note is saved as a spend, with wrong amounts

The user tried five times to log one debt: **an overdraft of ₦30,000 owed to Kuda**. None of them created a debt.

| # | Time | What the user said (our transcript) | PennyPlan replied |
| --- | --- | --- | --- |
| 1 | 11:22 | "I owe Kuda an overdraft of 30,000 naira." | Saved ₦10,000 · Other (category unclear) |
| 2 | 11:23 | "I took an overdraft from Kuda, [thirty] thousand naira, so I am owing Kuda." | Saved ₦30,000 · Other (category unclear) |
| 3 | 11:23 | Short note, unclear audio (5s) | "I could not find an amount" |
| 4 | 11:24 | "I owe Kuda [thirty] thousand naira." | Saved ₦1,000 · Ajo & contributions |
| 5 | 11:24 | "I am owing Kuda Bank [thirty] thousand naira." | Saved ₦1,000 · Other (category unclear) |

Our own speech-to-text also misheard parts of these notes: "naira" came out as "error" or "eras", "Kuda" as "CUDA" or "coulda", and "thirty thousand" as "a thousand". The production transcript is probably making the same mistakes. Check the stored transcripts first.

## Bugs
1. **Debt intent isn't detected.** "I owe…", "I am owing…", "I took an overdraft/loan from…" are debts, not spends. Every attempt was saved as a spend, which lowers safe-to-spend by money the user never spent. Per SPEC_DEBTS.md, this should create a Debt (`I_OWE`, person "Kuda", ₦30,000) and no spend entry.
2. **The amount is misheard and saved anyway.** "Thirty thousand naira" became ₦10,000, then ₦1,000. Large or unusual amounts are saved without a check.
3. **The category is nonsense.** "Ajo & contributions" for a bank overdraft. And when unsure, it saves as "Other" and asks the user to fix it later, instead of asking first.
4. **The reply hides what was heard.** The user can't see that "thirty thousand" was heard as "a thousand", so they keep retrying blindly (5 attempts).

## Fix
1. **Detect intent before parsing amounts.** Decide `spend | received | debt_new | debt_payment | question` first.
   - Debt cues: owe, owing, I dey owe, borrowed, borrow, took a loan, overdraft, credit, collected money from.
   - Creditors can be companies too (Kuda, FairMoney, Carbon, OPay, a shop), not only people.
2. **Tune transcription for Nigerian speech.**
   - Pass a vocabulary/prompt hint to the speech-to-text: naira, k (as in 5k), thousand, Kuda, OPay, PalmPay, Moniepoint, GTBank, ajo, esusu, overdraft, and common food items.
   - Normalise number words: "thirty thousand" → 30000, "30k" → 30000, "one-five" (₦1,500) when the context is clear.
3. **Echo what was heard.** Every voice-note reply starts with: `I heard: "I owe Kuda thirty thousand naira"`. The user can spot a mishear at a glance.
4. **Confirm instead of guessing.** Show a confirmation card with buttons instead of saving straight away when:
   - it's a debt,
   - the amount is ₦20,000 or more,
   - the category is unclear, or
   - the transcript confidence is low.
   For example:
   > I heard: "I owe Kuda thirty thousand naira"
   > Add a debt: you owe Kuda ₦30,000?
   > [Yes, add debt] [It's a spend] [Edit]
5. **Never save "Other" silently.** If the category is unknown, ask with 3 quick-reply buttons (best guesses) before saving.
6. **Spot repeated retries.** If the same user sends 3 or more voice notes within 3 minutes with UNDOs in between, reply: "Having trouble? Type it instead, like: owe Kuda 30000".

## Acceptance tests (Case 2)
1. "I owe Kuda 30,000 naira" (voice or text) shows a debt confirmation. On Yes, it creates Debt {Kuda, ₦30,000} and no spend entry.
2. "I took an overdraft from Kuda, thirty thousand naira" gives the same result.
3. "I dey owe Tunde 5k" gives Debt {Tunde, ₦5,000}.
4. "Paid Kuda 10k" when a Kuda debt is open records a payment, leaving ₦20,000.
5. Every voice-note reply includes "I heard: …".
6. "Thirty thousand" is never saved as ₦1,000 or ₦10,000: number words are normalised, and amounts of ₦20,000 or more are confirmed.
7. No voice note is saved as "Other" without asking first.
