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

/** Which period the Home's hero shows (B1-BusinessHome): Today · This week · Month. */
export type HomeRange = "today" | "week" | "month";

/** One day of "Profit this week", Monday to Sunday. */
export interface WeekBar {
  day: string;
  /** 0 Monday … 6 Sunday */
  index: number;
  netProfitKobo: number;
  /** nothing logged that day */
  quiet: boolean;
  /** a day not reached yet */
  future: boolean;
  today: boolean;
}

export interface HomeFigures {
  monthName: string;
  /** today, this week (from Monday) and this month, each up to today */
  ranges: Record<HomeRange, PeriodFigures>;
  /** Monday to Sunday of this week */
  week: WeekBar[];
  /** whole percent of the money put in that has been earned back, capped at 100; null with no money put in (or not every entry held) */
  paidBackPercent: number | null;
  /** today's business entries, newest first */
  todayEntries: LocalEntry[];
  month: PeriodFigures;
  /** one row for each of the last 30 days, today last, zeros included */
  thirtyDays: DayFigures[];
  /** null when the phone may not hold every entry (then the lines that need all of them are hidden, not guessed) */
  allTime: AllTimeFigures | null;
  recent: LocalEntry[];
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

/** Monday of this week, on the person's calendar (weeks start on Monday, as the API's statements do). */
export const mondayOf = (now: Date): Date => daysBefore(new Date(now.getFullYear(), now.getMonth(), now.getDate()), (now.getDay() + 6) % 7);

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
  const allTime = complete ? allTimeFigures(totalsOf(math), openingCashKobo) : null;
  const monday = mondayOf(now);
  const logged = new Set(math.map((e) => e.day));
  const weekRows = periodFigures(math, dayKey(monday), dayKey(daysBefore(monday, -6))).daily;
  return {
    monthName: now.toLocaleDateString("en-NG", { month: "long" }),
    ranges: { today: periodFigures(math, today, today), week: periodFigures(math, dayKey(monday), today), month },
    week: weekRows.map((row, index) => ({ day: row.day, index, netProfitKobo: row.netProfitKobo, quiet: !logged.has(row.day), future: row.day > today, today: row.day === today })),
    paidBackPercent: allTime && allTime.earnedBackKobo !== null && allTime.capitalInKobo > 0 ? Math.max(0, Math.min(100, Math.floor((allTime.earnedBackKobo * 100) / allTime.capitalInKobo))) : null,
    todayEntries: entries.filter((e) => e.businessKind && !e.deleted && dayKey(new Date(e.occurredAt)) === today),
    month,
    thirtyDays,
    allTime,
    recent: entries.filter((e) => e.businessKind && !e.deleted).slice(0, RECENT_COUNT),
    isEmpty: math.length === 0,
    lossMonth: month.netProfitKobo < 0,
  };
}
