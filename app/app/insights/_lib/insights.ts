import type { SummaryPeriod } from "@/lib/queries/insights";

/** The four periods the Insights page offers. ("today" exists in the API but Home already covers it.) */
export type InsightsPeriod = Extract<SummaryPeriod, "week" | "last_week" | "month" | "last_month">;

/** A finished period can be compared fairly with the one before it. A running one cannot. */
export const isFinished = (period: InsightsPeriod) => period === "last_week" || period === "last_month";

export const unitOf = (period: InsightsPeriod): "week" | "month" => (period === "week" || period === "last_week" ? "week" : "month");

export type Change = { kind: "none" } | { kind: "same" } | { kind: "less" | "more"; percent: number };

/**
 * How spending compares with the period before. The API compares the period so far with the WHOLE previous one, so on
 * a half-finished week "60% less" would only mean the week is not over. This therefore answers only for finished
 * periods; for a running one the page shows last period's total and draws no conclusion.
 */
export function changeFor(period: InsightsPeriod, percent: number | null): Change {
  if (!isFinished(period) || percent === null) return { kind: "none" };
  if (Math.abs(percent) <= 2) return { kind: "same" };
  return percent < 0 ? { kind: "less", percent: Math.abs(percent) } : { kind: "more", percent };
}

export interface TopCategory {
  categoryId: string | null;
  name: string;
  spentKobo: number;
  percentOfSpending: number;
}

export interface Segment {
  id: string;
  categoryId: string | null;
  name: string;
  spentKobo: number;
  percent: number;
  isRest: boolean;
}

/** The top categories plus one "everything else" piece, so the pieces always add up to all of the spending. */
export function breakdown(top: TopCategory[], totalExpenseKobo: number): Segment[] {
  if (totalExpenseKobo <= 0) return [];
  const segments: Segment[] = top
    .filter((c) => c.spentKobo > 0)
    .map((c, i) => ({ id: `${c.categoryId ?? "none"}-${i}`, categoryId: c.categoryId, name: c.name, spentKobo: c.spentKobo, percent: (c.spentKobo / totalExpenseKobo) * 100, isRest: false }));
  const named = segments.reduce((sum, s) => sum + s.spentKobo, 0);
  const rest = totalExpenseKobo - named;
  if (rest > 0) segments.push({ id: "rest", categoryId: null, name: "", spentKobo: rest, percent: (rest / totalExpenseKobo) * 100, isRest: true });
  return segments;
}

/** The day with the most spending, or null when nothing was spent. A tie goes to the later day. */
export function busiestDay(days: { date: string; expenseKobo: number }[]): { date: string; expenseKobo: number } | null {
  let best: { date: string; expenseKobo: number } | null = null;
  for (const d of days) if (d.expenseKobo > 0 && (!best || d.expenseKobo >= best.expenseKobo)) best = d;
  return best;
}

/** "12 to 18 Oct", or "28 Sep to 4 Oct" across a month end. `end` is exclusive, as the API sends it. */
export function rangeLabel(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const last = new Date(Date.parse(endIso) - 1);
  const day = (d: Date) => d.toLocaleDateString("en-NG", { day: "numeric" });
  const dayMonth = (d: Date) => d.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
  return start.getMonth() === last.getMonth() ? `${day(start)} to ${dayMonth(last)}` : `${dayMonth(start)} to ${dayMonth(last)}`;
}

export interface Day {
  date: string;
  expenseKobo: number;
}

/** The biggest categories and what share of the spending they made up together. Null when nothing was spent. */
export function topShare(top: TopCategory[], count = 2): { names: string[]; percent: number } | null {
  const lead = top.filter((c) => c.spentKobo > 0).slice(0, count);
  if (lead.length === 0) return null;
  return { names: lead.map((c) => c.name), percent: Math.round(lead.reduce((sum, c) => sum + c.percentOfSpending, 0)) };
}

/** What is left of what came in: money in minus money out, and that as a share of the money in. */
export function leftOver(incomeKobo: number, expenseKobo: number): { kobo: number; percent: number | null } {
  const kobo = incomeKobo - expenseKobo;
  return { kobo, percent: incomeKobo > 0 ? Math.round((kobo / incomeKobo) * 100) : null };
}

/**
 * Today next to the same weekday last week: a fair comparison, since both are one day. Null when today is not in this
 * week's days, or last week has no matching day.
 */
export function sameWeekday(thisWeek: Day[], lastWeek: Day[], todayKey: string): { date: string; thisKobo: number; lastKobo: number } | null {
  const i = thisWeek.findIndex((d) => d.date.slice(0, 10) === todayKey);
  const last = lastWeek[i];
  if (i < 0 || !last) return null;
  return { date: thisWeek[i].date, thisKobo: thisWeek[i].expenseKobo, lastKobo: last.expenseKobo };
}
