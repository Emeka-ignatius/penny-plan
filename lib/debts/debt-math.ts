/**
 * The rules of a debt, as pure functions (docs/v2/SPEC_DEBTS.md, section 5). No database, no clock: so every edge case can be
 * tested to the kobo, and the web app can run the very same arithmetic on the device with no signal.
 *
 * Nothing here is ever stored. "Remaining" and "status" are worked out from the debt, its increases and the entries that repay
 * it, so they cannot drift, and two devices that hold the same data always show the same thing.
 *
 * This is the web mirror of the API's `debt-math.ts` (the repos cannot import each other). Both are tested against
 * `test/fixtures/debt-math.v1.json` (byte-identical in both repos, checksum-verified). Change the rules in BOTH, with a new
 * fixture version: never edit a published fixture.
 */
export type DebtStatus = 'OPEN' | 'CLEARED' | 'FORGIVEN';

export interface DebtMathDebt {
  /** the amount first owed, in whole kobo */
  initialKobo: number;
  /** set only when the person closed the debt without paying it all; the one stored part of the status */
  forgivenAt: Date | null;
}

/** An entry that repays the debt. Only entries that are not deleted belong here. */
export interface DebtMathRepayment {
  amountKobo: number;
  occurredAt: Date;
}

export interface DebtFigures {
  /** initial amount plus every "borrowed more" that is not undone */
  totalKobo: number;
  paidKobo: number;
  /** never below 0 */
  remainingKobo: number;
  /** how much more than the total was paid; shown as a quiet note, never an alarm */
  overpaidKobo: number;
  status: DebtStatus;
  /** when the payment that finished the debt was made; null while it is open (or if it was reopened) */
  clearedAt: Date | null;
}

const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);

/** `increases` are the amounts of the "borrowed more" rows that are not deleted. */
export function computeDebt(debt: DebtMathDebt, increases: number[], repayments: DebtMathRepayment[]): DebtFigures {
  const totalKobo = debt.initialKobo + sum(increases);
  const paidKobo = sum(repayments.map((r) => r.amountKobo));
  const remainingKobo = Math.max(0, totalKobo - paidKobo);
  const overpaidKobo = Math.max(0, paidKobo - totalKobo);
  const status: DebtStatus = debt.forgivenAt ? 'FORGIVEN' : remainingKobo === 0 ? 'CLEARED' : 'OPEN';

  let clearedAt: Date | null = null;
  if (totalKobo > 0 && paidKobo >= totalKobo) {
    // The payment that took the running total to the debt is the one that cleared it. Oldest first; a tie keeps the given order.
    const ordered = repayments.map((r, i) => ({ r, i })).sort((a, b) => a.r.occurredAt.getTime() - b.r.occurredAt.getTime() || a.i - b.i);
    let running = 0;
    for (const { r } of ordered) {
      running += r.amountKobo;
      if (running >= totalKobo) {
        clearedAt = r.occurredAt;
        break;
      }
    }
  }
  return { totalKobo, paidKobo, remainingKobo, overpaidKobo, status, clearedAt };
}

export interface DebtSummary {
  /** what is still being worked on: the total, what has been paid of it, and what is left */
  owedKobo: number;
  paidKobo: number;
  remainingKobo: number;
  openCount: number;
  clearedCount: number;
  forgivenCount: number;
}

/**
 * The summary card. Owed, Paid and Left cover the OPEN debts, so a cleared debt moves to the Cleared list rather than quietly
 * shrinking the numbers a person is working on. A forgiven debt is never counted as paid.
 */
export function summarise(figures: DebtFigures[]): DebtSummary {
  const open = figures.filter((f) => f.status === 'OPEN');
  return {
    owedKobo: sum(open.map((f) => f.totalKobo)),
    paidKobo: sum(open.map((f) => f.paidKobo)),
    remainingKobo: sum(open.map((f) => f.remainingKobo)),
    openCount: open.length,
    clearedCount: figures.filter((f) => f.status === 'CLEARED').length,
    forgivenCount: figures.filter((f) => f.status === 'FORGIVEN').length,
  };
}
