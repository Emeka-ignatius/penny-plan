import type { LocalEntry } from "@/lib/offline-sync/db";

export type Period = "ALL" | "TODAY" | "WEEK" | "MONTH";
export type TypeFilter = "ALL" | "EXPENSE" | "INCOME";

export interface Filters {
  period: Period;
  type: TypeFilter;
  categoryId: string | null;
  query: string;
}

export const NO_FILTERS: Filters = { period: "ALL", type: "ALL", categoryId: null, query: "" };

export const isFiltering = (f: Filters) => f.period !== "ALL" || f.type !== "ALL" || f.categoryId !== null || f.query.trim() !== "";

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Where a period begins on this phone's clock: today at midnight, this Monday, the 1st. Null means no start. */
export function periodStart(period: Period, now = new Date()): Date | null {
  const today = startOfDay(now);
  if (period === "TODAY") return today;
  if (period === "WEEK") {
    const sinceMonday = (today.getDay() + 6) % 7; // Monday = 0
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() - sinceMonday);
  }
  if (period === "MONTH") return new Date(today.getFullYear(), today.getMonth(), 1);
  return null;
}

/** Every word typed must be found somewhere: note, person, category name, or the amount ("4500"). */
export function matchesQuery(entry: LocalEntry, query: string, categoryName: string | null): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = [entry.note, entry.counterparty, categoryName, String(entry.amountKobo / 100), entry.amountKobo % 100 === 0 ? "" : (entry.amountKobo / 100).toFixed(2)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return words.every((w) => haystack.includes(w.replace(/^₦|^n(?=\d)/, "").replace(/,/g, "")));
}

export function applyFilters(entries: LocalEntry[], f: Filters, nameOf: (id: string | null) => string | null, now = new Date()): LocalEntry[] {
  const start = periodStart(f.period, now)?.getTime() ?? null;
  return entries.filter((e) => {
    if (e.deleted) return false;
    if (start !== null && Date.parse(e.occurredAt) < start) return false;
    if (f.type !== "ALL" && e.type !== f.type) return false;
    if (f.categoryId && e.categoryId !== f.categoryId) return false;
    return matchesQuery(e, f.query, nameOf(e.categoryId));
  });
}

export interface Totals {
  spentKobo: number;
  receivedKobo: number;
  count: number;
}

export function summarise(entries: LocalEntry[]): Totals {
  let spentKobo = 0;
  let receivedKobo = 0;
  for (const e of entries) {
    if (e.type === "EXPENSE") spentKobo += e.amountKobo;
    else receivedKobo += e.amountKobo;
  }
  return { spentKobo, receivedKobo, count: entries.length };
}

export interface DayGroup extends Totals {
  key: string;
  label: string;
  rows: LocalEntry[];
}

/** Newest day first, each with its own totals. Entries inside a day keep the order they were given in. */
export function groupByDay(entries: LocalEntry[], now = new Date()): DayGroup[] {
  const today = startOfDay(now).getTime();
  const groups = new Map<string, DayGroup>();
  for (const e of entries) {
    const day = startOfDay(new Date(e.occurredAt));
    const key = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
    let g = groups.get(key);
    if (!g) {
      const diff = Math.round((today - day.getTime()) / 86_400_000);
      // A day from another year says so: "Tue, 25 Feb" alone cannot be told from this year's.
      const otherYear = day.getFullYear() !== now.getFullYear();
      const label = diff === 0 ? "Today" : diff === 1 ? "Yesterday" : day.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", ...(otherYear && { year: "numeric" }) });
      g = { key, label, rows: [], spentKobo: 0, receivedKobo: 0, count: 0 };
      groups.set(key, g);
    }
    g.rows.push(e);
    g.count++;
    if (e.type === "EXPENSE") g.spentKobo += e.amountKobo;
    else g.receivedKobo += e.amountKobo;
  }
  return [...groups.values()];
}

export interface UsedCategory {
  id: string;
  count: number;
}

/** The categories this person has actually used, most used first, so the filter row shows only what is useful. */
export function categoriesUsed(entries: LocalEntry[], limit = 12): UsedCategory[] {
  const counts = new Map<string, number>();
  for (const e of entries) if (!e.deleted && e.categoryId) counts.set(e.categoryId, (counts.get(e.categoryId) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id, count]) => ({ id, count }));
}

/**
 * Filters named in the address, so a link from Insights ("See these entries") opens Activity already filtered:
 * ?period=WEEK&category=cat_food&type=EXPENSE. Anything unrecognised is ignored rather than trusted.
 */
export function filtersFromParams(params: { get(name: string): string | null }): Filters {
  const period = params.get("period");
  const type = params.get("type");
  const category = params.get("category");
  return {
    period: period === "TODAY" || period === "WEEK" || period === "MONTH" ? period : "ALL",
    type: type === "EXPENSE" || type === "INCOME" ? type : "ALL",
    categoryId: category && /^[A-Za-z0-9_-]{1,64}$/.test(category) ? category : null,
    query: "",
  };
}
