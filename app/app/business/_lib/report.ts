import { allTimeFigures, periodFigures, totalsOf, type AllTimeFigures, type PeriodFigures } from "@/lib/business/business-math";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { dayKey } from "../../_lib/add/when";
import { statementRequest, type StatementChoice } from "../../activity/_lib/statement";
import { BUSINESS_READ_LIMIT, toMathEntries } from "./business-home";

/** The days a report covers: "2026-12-01" to "2026-12-09", both included, on the phone's own calendar. */
export interface ReportRange {
  first: string;
  last: string;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MAX_DAYS = 366;

const number = (day: string): number => {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
const text = (n: number): string => new Date(n * 86_400_000).toISOString().slice(0, 10);
/** "1 Dec 2026", the same way the PDF writes a day. */
export const dayWords = (day: string): string => {
  const [y, m, d] = day.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
export const rangeWords = (r: ReportRange): string => (r.first === r.last ? dayWords(r.first) : `${dayWords(r.first)} to ${dayWords(r.last)}`);
export const daysIn = (r: ReportRange): number => number(r.last) - number(r.first) + 1;

/**
 * The days a report covers, worked out the way the API works out a statement's (weeks start on Monday; "this week" and "this month"
 * run up to today), so the screen and the emailed PDF always cover the same days. Pure: the clock is passed in.
 * A problem is the name of the line to show instead.
 */
export function reportRange(choice: StatementChoice, from: string, to: string, now: Date = new Date()): { range: ReportRange } | { problem: "pickDates" | "datesOrder" | "futureStart" } {
  const today = number(dayKey(now));
  if (choice === "CUSTOM") {
    const checked = statementRequest("CUSTOM", from, to);
    if ("problem" in checked) return checked;
    if (number(from) > today) return { problem: "futureStart" };
    return { range: { first: from, last: text(Math.min(number(to), today)) } };
  }
  const month = dayKey(now).slice(0, 7);
  const monday = today - ((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getDay() + 6) % 7);
  if (choice === "THIS_WEEK") return { range: { first: text(monday), last: text(today) } };
  if (choice === "LAST_WEEK") return { range: { first: text(monday - 7), last: text(monday - 1) } };
  const firstOfMonth = number(`${month}-01`);
  if (choice === "THIS_MONTH") return { range: { first: text(firstOfMonth), last: text(today) } };
  const lastMonthEnd = firstOfMonth - 1;
  return { range: { first: `${text(lastMonthEnd).slice(0, 7)}-01`, last: text(lastMonthEnd) } };
}

export interface ReportFigures {
  period: PeriodFigures;
  /** the whole life of the business, so "right now"; null when the phone may not hold every entry */
  allTime: AllTimeFigures | null;
  /** false when the range reaches back past the oldest entry the phone read, so the period's figures may be short */
  complete: boolean;
  /** nothing logged in the range */
  isEmpty: boolean;
}

/**
 * Everything the Report shows for a range, worked out on the phone with the shared business maths (the same maths the API uses for
 * the PDF, so the two agree). Nothing is stored. `entries` is the business's entries, newest first, as the Business home reads them.
 */
export function reportFigures(entries: LocalEntry[], range: ReportRange, openingCashKobo: number | null): ReportFigures {
  const math = toMathEntries(entries);
  const atLimit = entries.length >= BUSINESS_READ_LIMIT;
  const oldest = entries.length ? dayKey(new Date(entries[entries.length - 1].occurredAt)) : null;
  // At the read limit the phone may be missing older entries: a range that starts after the oldest one read is still whole.
  const complete = !atLimit || (oldest !== null && range.first > oldest);
  const period = periodFigures(math, range.first, range.last);
  const inRange = math.filter((e) => e.day >= range.first && e.day <= range.last);
  return {
    period,
    allTime: atLimit ? null : allTimeFigures(totalsOf(math), openingCashKobo),
    complete,
    isEmpty: inRange.length === 0,
  };
}
