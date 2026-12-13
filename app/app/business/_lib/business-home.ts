import { allTimeFigures, periodFigures, totalsOf, type AllTimeFigures, type BusinessMathEntry, type DayFigures, type PeriodFigures } from "@/lib/business/business-math";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { dayKey } from "../../_lib/add/when";

/** How many of the phone's business entries the Business home reads. A business that has more would get wrong all-time lines, so those are hidden. */
export const BUSINESS_READ_LIMIT = 10_000;
export const RECENT_COUNT = 8;

/** The entries the maths needs: business ones that are not deleted, each on the person's local calendar day. */
export function toMathEntries(entries: LocalEntry[]): BusinessMathEntry[] {
  return entries.flatMap((e): BusinessMathEntry[] =>
    e.businessKind && !e.deleted ? [{ kind: e.businessKind, category: e.businessKind === "COST" ? (e.businessCategory ?? "OTHER") : null, amountKobo: e.amountKobo, day: dayKey(new Date(e.occurredAt)) }] : [],
  );
}

export interface HomeFigures {
  monthName: string;
  month: PeriodFigures;
  /** one row for each of the last 30 days, today last, zeros included */
  thirtyDays: DayFigures[];
  /** null when the phone may not hold every entry (then the lines that need all of them are hidden, not guessed) */
  allTime: AllTimeFigures | null;
  recent: LocalEntry[];
  /** every business entry on the phone that is not deleted, newest first: what "Show more" walks through */
  list: LocalEntry[];
  /** nothing logged yet */
  isEmpty: boolean;
  /** this month's costs are higher than its sales */
  lossMonth: boolean;
}

const daysBefore = (now: Date, n: number): Date => {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d;
};

/**
 * Everything the Business home shows, worked out on the phone from the entries it holds (so it works with no signal and counts an
 * entry the moment it is logged). Uses the shared business maths, the same as the API. Nothing is stored.
 */
export function homeFigures(entries: LocalEntry[], openingCashKobo: number | null, now: Date = new Date()): HomeFigures {
  const math = toMathEntries(entries);
  const today = dayKey(now);
  const monthStart = `${today.slice(0, 7)}-01`;
  const month = periodFigures(math, monthStart, today);
  const thirtyDays = periodFigures(math, dayKey(daysBefore(now, 29)), today).daily;
  const complete = entries.length < BUSINESS_READ_LIMIT;
  const list = entries.filter((e) => e.businessKind && !e.deleted);
  return {
    monthName: now.toLocaleDateString("en-NG", { month: "long" }),
    month,
    thirtyDays,
    allTime: complete ? allTimeFigures(totalsOf(math), openingCashKobo) : null,
    recent: list.slice(0, RECENT_COUNT),
    list,
    isEmpty: math.length === 0,
    lossMonth: month.netProfitKobo < 0,
  };
}
