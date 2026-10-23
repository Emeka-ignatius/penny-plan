export type Pace = "on_track" | "ahead";

/**
 * Is this period's spending moving faster than the days passing? Compared plainly: share of the budget used against
 * share of the period gone. A small cushion avoids flagging a normal day. There is no "over" here: the wording is
 * "a bit ahead of pace", never an alarm.
 */
export function paceOf({ amountKobo, remainingKobo, periodStart, periodEnd, now = Date.now() }: { amountKobo: number; remainingKobo: number; periodStart: string; periodEnd: string; now?: number }): Pace | null {
  const start = Date.parse(periodStart);
  const end = Date.parse(periodEnd);
  if (!(amountKobo > 0) || !(end > start)) return null;
  const elapsed = Math.min(1, Math.max(0, (now - start) / (end - start)));
  const used = Math.min(1, Math.max(0, 1 - remainingKobo / amountKobo));
  return used > elapsed + 0.1 ? "ahead" : "on_track";
}
