import type { components } from "@/lib/api/schema";
import { parseNairaInput } from "@/lib/money";
import { wholeNaira } from "@/app/app/_lib/whole-naira";

export type History = components["schemas"]["BudgetHistoryResponse"];
export type HistoryPeriod = components["schemas"]["HistoryPeriodResponse"];
export type WeekdayPattern = components["schemas"]["WeekdayPatternResponse"];
export type BudgetActivity = components["schemas"]["BudgetActivityResponse"];

export type Budget = components["schemas"]["BudgetResponse"];
export type BudgetPeriod = Budget["period"];

export interface BudgetGroups {
  /** Limits on all spending, weekly first. */
  overall: Budget[];
  /** Limits on one category, the most used first so what needs a look is on top. */
  categories: Budget[];
}

export function groupBudgets(list: readonly Budget[]): BudgetGroups {
  const overall = list.filter((b) => b.categoryId === null).sort((a, b) => (a.period === b.period ? 0 : a.period === "WEEK" ? -1 : 1));
  const categories = list.filter((b) => b.categoryId !== null).sort((a, b) => b.percentUsed - a.percentUsed || (a.categoryName ?? "").localeCompare(b.categoryName ?? ""));
  return { overall, categories };
}

/** How full the BAR is, 0 to 100, whatever the API sends. The words use the real figure (150% used), never this one. */
export const fillPercent = (b: Pick<Budget, "percentUsed">): number => Math.max(0, Math.min(100, Math.round(b.percentUsed)));

/** The colour of the bar: orange while there is room, amber from 80% (DESIGN.md: never red for spending). */
export const barTone = (status: Budget["status"]): "brand" | "warning" => (status === "on_track" ? "brand" : "warning");

/** Periods that already have an overall limit, so the sheet can offer only the other one. */
export const takenOverall = (list: readonly Budget[]): Set<BudgetPeriod> => new Set(list.filter((b) => b.categoryId === null).map((b) => b.period));

/** Is there already a budget for this category and period? (The API refuses a second one.) */
export const exists = (list: readonly Budget[], categoryId: string | null, period: BudgetPeriod): boolean => list.some((b) => b.categoryId === categoryId && b.period === period);

/** The share used as people read it: 150 when ₦30,000 has gone from a ₦20,000 limit. */
export const usedPercent = (b: Pick<Budget, "percentUsed">): number => Math.max(0, Math.round(b.percentUsed));

/** Kobo to the plain naira text for an amount box: 1000000 -> "10000", 150050 -> "1500.5". */
export const nairaText = (kobo: number): string => String(kobo / 100);

export type BudgetFilter = "ALL" | "ON_TRACK" | "LOOK";

/** "Needs a look" is anything from 80% used upwards, including over. */
export const matchesFilter = (b: Pick<Budget, "status">, filter: BudgetFilter): boolean => filter === "ALL" || (filter === "ON_TRACK" ? b.status === "on_track" : b.status !== "on_track");

export const countFilters = (list: readonly Budget[]): Record<BudgetFilter, number> => ({
  ALL: list.length,
  ON_TRACK: list.filter((b) => matchesFilter(b, "ON_TRACK")).length,
  LOOK: list.filter((b) => matchesFilter(b, "LOOK")).length,
});

/** What is left to spend each remaining day, in whole kobo. Null once the money or the days are used up. */
export const perDayKobo = (b: Pick<Budget, "remainingKobo" | "daysLeft">): number | null => (b.remainingKobo > 0 && b.daysLeft > 0 ? wholeNaira(b.remainingKobo / b.daysLeft) : null);

export type Tip = { kind: "over"; budget: Budget } | { kind: "near"; budget: Budget } | { kind: "steady" };

/** One thing worth saying: the budget closest to (or past) its limit, the one for all spending included. Facts only, never a scolding. */
export function tipFor(list: readonly Budget[]): Tip | null {
  if (list.length === 0) return null;
  const worst = [...list].sort((a, b) => b.percentUsed - a.percentUsed)[0];
  if (worst.status === "over") return { kind: "over", budget: worst };
  if (worst.status === "near") return { kind: "near", budget: worst };
  return { kind: "steady" };
}

/**
 * When the period starts again, as people say it: "Monday" for a week, "1 November" for a month. The API's end falls
 * just before midnight in the person's own time, so nudge 12 hours and read it in UTC: right in any time zone.
 */
export function startsAgain(b: Pick<Budget, "period" | "periodEnd">): string {
  const d = new Date(Date.parse(b.periodEnd) + 12 * 3_600_000);
  return b.period === "WEEK" ? d.toLocaleDateString("en-NG", { weekday: "long", timeZone: "UTC" }) : d.toLocaleDateString("en-NG", { day: "numeric", month: "long", timeZone: "UTC" });
}

const NAIRA_1000 = 100_000;

/** Where we are in the period, for the small badge: "Wed" in a week, "19 Oct" in a month. */
export const todayLabel = (period: BudgetPeriod, now = new Date()): string => (period === "WEEK" ? now.toLocaleDateString("en-NG", { weekday: "short" }) : now.toLocaleDateString("en-NG", { day: "numeric", month: "short" }));

/**
 * Quick ways to change a limit, smallest first. Under the limit: a little more. Over it: the first choice covers what
 * was spent (rounded up to the next ₦1,000) and the others leave some room, so no choice offered leaves you still over.
 */
export function quickRaises(b: Pick<Budget, "period" | "amountKobo" | "spentKobo">): number[] {
  const over = b.spentKobo > b.amountKobo;
  const base = over ? Math.ceil(b.spentKobo / NAIRA_1000) * NAIRA_1000 : b.amountKobo;
  const steps = over ? (b.period === "WEEK" ? [0, 5 * NAIRA_1000, 10 * NAIRA_1000] : [0, 10 * NAIRA_1000, 20 * NAIRA_1000]) : b.period === "WEEK" ? [NAIRA_1000, 5 * NAIRA_1000] : [5 * NAIRA_1000, 10 * NAIRA_1000];
  return [...new Set(steps.map((step) => base + step))];
}


/** "12 Oct": the day a period began. The API's start is a local midnight, so nudge 12 hours and read it in UTC: right in any time zone. */
export const dateLabel = (iso: string): string => new Date(Date.parse(iso) + 12 * 3_600_000).toLocaleDateString("en-NG", { day: "numeric", month: "short", timeZone: "UTC" });

/** History is worth showing only with at least two periods that had a limit; less than that would be a guess. */
export const showHistory = (history: Pick<History, "summary"> | undefined): boolean => (history?.summary.countedPeriods ?? 0) >= 2;

/** Some limits predate our records of changes, so say so instead of presenting them as exact. */
export const anyInexact = (periods: readonly Pick<HistoryPeriod, "limitKobo" | "exact">[]): boolean => periods.some((p) => p.limitKobo !== null && !p.exact);

export interface Bar {
  key: string;
  label: string;
  /** height of the bar as a share of the chart, 0 to 100 */
  height: number;
  percent: number | null;
  tone: "brand" | "warning" | "none";
}

/** One bar per finished period. The chart is as tall as the biggest of 100% and the highest bar, so the limit line always shows. */
export function historyBars(periods: readonly HistoryPeriod[]): { bars: Bar[]; limitLine: number } {
  const top = Math.max(100, ...periods.map((p) => p.percentUsed ?? 0));
  const bars = periods.map<Bar>((p) => ({
    key: p.start,
    label: dateLabel(p.start),
    height: p.percentUsed === null ? 0 : Math.max(4, Math.round((p.percentUsed / top) * 100)),
    percent: p.percentUsed,
    tone: p.percentUsed === null ? "none" : p.status === "on_track" ? "brand" : "warning",
  }));
  return { bars, limitLine: Math.round((100 / top) * 100) };
}

/** Monday = 1 ... Sunday = 7, the way the API numbers weekdays. */
export const weekdayNumber = (d: Date = new Date()): number => ((d.getDay() + 6) % 7) + 1;

/** The usual spend on a given weekday, or null when there is not enough history or nothing usually happens that day. */
export function usualOn(pattern: Pick<WeekdayPattern, "enough" | "days"> | undefined, weekday: number): number | null {
  if (!pattern?.enough) return null;
  const day = pattern.days.find((d) => d.weekday === weekday);
  return day && day.averageKobo > 0 ? day.averageKobo : null;
}

/** The days money usually comes in, biggest first. */
export function topDays(pattern: Pick<WeekdayPattern, "enough" | "days"> | undefined, count = 3): WeekdayPattern["days"] {
  if (!pattern?.enough) return [];
  return [...pattern.days].filter((d) => d.averageKobo > 0).sort((a, b) => b.averageKobo - a.averageKobo || a.weekday - b.weekday).slice(0, count);
}

/** Entry counts by budget id, for the cards. */
export const activityById = (items: readonly BudgetActivity[] | undefined): Map<string, BudgetActivity> => new Map((items ?? []).map((i) => [i.budgetId, i]));

/** Days in the week (7) or in this calendar month, for "about ₦X a day". */
export const daysInPeriod = (period: BudgetPeriod, now: Date = new Date()): number => (period === "WEEK" ? 7 : new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate());

/** The amount box after a quick "+₦5,000" tap. Reads what is typed ("5k", "₦1,500"); an empty or unreadable box counts as nothing. */
export function addToAmountText(text: string, addKobo: number): string {
  const parsed = parseNairaInput(text);
  return nairaText((parsed.ok ? parsed.kobo : 0) + addKobo);
}

/** What the category limits add up to for a period, leaving out one budget being changed and adding the amount being typed. */
export function plannedInCategories(list: readonly Budget[], period: BudgetPeriod, { excludeId, adding = 0 }: { excludeId?: string; adding?: number } = {}): number {
  return list.filter((b) => b.period === period && b.categoryId !== null && b.id !== excludeId).reduce((sum, b) => sum + b.amountKobo, 0) + adding;
}

export const overallFor = (list: readonly Budget[], period: BudgetPeriod): Budget | undefined => list.find((b) => b.categoryId === null && b.period === period);
