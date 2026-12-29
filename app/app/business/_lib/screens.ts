import type { PeriodFigures } from "@/lib/business/business-math";
import { saleSuggestions, type BusinessSells } from "@/lib/business/business-sells";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { dayKey } from "../../_lib/add/when";
import { daysIn, reportRange, type ReportRange } from "./report";

/**
 * The pure parts of the business screens as the designer drew them (B1-BusinessHome, B1-AddSale, B1-BusinessActivity, B2-Report),
 * mirroring the phone app's `components/business/business-logic.ts` so the phone and the web count and word things the same way.
 * Nothing here is stored: everything is worked out from the entries each time.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "You keep ₦35 of every ₦100": the margin, in naira of every ₦100 sold. Null with no sales or a loss. */
export const keepOf100 = (p: Pick<PeriodFigures, "marginPercent">): number | null => (p.marginPercent === null || p.marginPercent < 0 ? null : p.marginPercent);

/**
 * "Penny's tip: at this pace it's all back by mid-March." From the profit earned back since the business started, the day the rest
 * would be back at the same pace, as early / mid / late in a month. Null when it can't be said honestly: nothing put in, nothing
 * earned back yet, under a week of history, or more than two years away. "all-back" once all of it has come back.
 */
export type PaceTip = { kind: "all-back" } | { kind: "by"; part: "early" | "mid" | "late"; month: number; year: number };

export function paceTip(f: { capitalInKobo: number; earnedBackKobo: number | null }, startedOn: string, now: Date = new Date()): PaceTip | null {
  if (f.capitalInKobo <= 0 || f.earnedBackKobo === null || f.earnedBackKobo <= 0) return null;
  if (f.earnedBackKobo >= f.capitalInKobo) return { kind: "all-back" };
  const [y, m, d] = startedOn.split("-").map(Number);
  if (!y || !m || !d) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today.getTime() - new Date(y, m - 1, d).getTime()) / 86_400_000) + 1;
  if (days < 7) return null;
  const perDay = f.earnedBackKobo / days;
  const left = Math.ceil((f.capitalInKobo - f.earnedBackKobo) / perDay);
  if (left > 730) return null;
  const at = new Date(today);
  at.setDate(at.getDate() + left);
  const day = at.getDate();
  return { kind: "by", part: day <= 10 ? "early" : day <= 20 ? "mid" : "late", month: at.getMonth(), year: at.getFullYear() };
}

/** What a sale was called, tidied for comparing: "Jollof rice " and "jollof rice" are one item. */
const itemKey = (name: string): string => name.trim().replace(/\s+/g, " ").toLowerCase();
export const sameItem = (a: string, b: string): boolean => itemKey(a) === itemKey(b);

/**
 * The names of recent sales on this phone, newest first, each once, at most `max`. Nothing new is stored: an item is simply what a
 * sale was called (its note).
 */
export function recentItems(entries: readonly LocalEntry[], max = 6): string[] {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const e of entries) {
    if (e.deleted || e.businessKind !== "SALE" || !e.note?.trim()) continue;
    const name = e.note.trim().replace(/\s+/g, " ");
    if (name.length > 30) continue;
    const key = itemKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(name);
    if (items.length >= max) break;
  }
  return items;
}

/**
 * The chips of "What was sold" (B1-AddSale; owner rule 29 Dec 2026): what is on the card now if it is new, then the person's own
 * recent items, then the suggestions for what the business sells, with no item twice (compared without case or extra spaces).
 * "+ New item" is drawn after these by the sheet, always, so a list never limits what can be logged.
 */
export function saleItemChips({ current, recent, sells, max = 12 }: { current: string; recent: readonly string[]; sells: BusinessSells | null | undefined; max?: number }): string[] {
  const out: string[] = [];
  const add = (name: string) => {
    const tidy = name.trim().replace(/\s+/g, " ");
    if (tidy && !out.some((o) => sameItem(o, tidy))) out.push(tidy);
  };
  add(current);
  for (const r of recent) add(r);
  for (const s of saleSuggestions(sells)) add(s);
  return out.slice(0, max);
}

export interface SoldItem {
  name: string;
  salesKobo: number;
  /** whole percent of all sales in the days */
  percent: number;
}

/** "What sold most" (B2-Report): sales in the days grouped by what they were called, the top `max`. Sales with no words are left out. */
export function soldMost(entries: readonly LocalEntry[], range: ReportRange, max = 3): SoldItem[] {
  const by = new Map<string, { name: string; kobo: number }>();
  let total = 0;
  for (const e of entries) {
    if (e.deleted || e.businessKind !== "SALE") continue;
    const day = dayKey(new Date(e.occurredAt));
    if (day < range.first || day > range.last) continue;
    total += e.amountKobo;
    const name = e.note?.trim().replace(/\s+/g, " ");
    if (!name) continue;
    const key = itemKey(name);
    const row = by.get(key) ?? { name, kobo: 0 };
    row.kobo += e.amountKobo;
    by.set(key, row);
  }
  return [...by.values()]
    .sort((a, b) => b.kobo - a.kobo)
    .slice(0, max)
    .map((r) => ({ name: r.name, salesKobo: r.kobo, percent: total > 0 ? Math.round((r.kobo * 100) / total) : 0 }));
}

/** "1–26 Dec 2026", "22–26 Dec", "6 Nov – 26 Dec 2026": the report's days, short (B2-Report's subtitle). */
export function shortSpan(r: ReportRange, now: Date = new Date()): string {
  const [y1, m1, d1] = r.first.split("-").map(Number);
  const [y2, m2, d2] = r.last.split("-").map(Number);
  const year = y2 === now.getFullYear() && y1 === y2 && m1 === m2 && m2 === now.getMonth() + 1 && d2 - d1 < 7 ? "" : ` ${y2}`;
  if (r.first === r.last) return `${d1} ${MONTHS[m1 - 1]}${year}`;
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${MONTHS[m2 - 1]}${year}`;
  if (y1 === y2) return `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]} ${y2}`;
  return `${d1} ${MONTHS[m1 - 1]} ${y1} – ${d2} ${MONTHS[m2 - 1]} ${y2}`;
}

/** "Wed 24 Dec": a day as the report's best and slowest day cards and the activity headings write it. */
export const shortDay = (day: string): string => {
  const [y, m, d] = day.split("-").map(Number);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(y, m - 1, d).getDay()];
  return `${weekday} ${d} ${MONTHS[m - 1]}`;
};

/** The report's four choices (B2-Report): This week · This month · Last month · All time. */
export type ReportChoice = "week" | "month" | "last" | "all";
export type StatementBody = { period: "THIS_WEEK" | "THIS_MONTH" | "LAST_MONTH" | "CUSTOM"; from?: string; to?: string };

/** The days of a choice, and what to ask the statement email for (null: longer than a statement can cover). "All time" runs from the start day. */
export function reportChoiceRange(choice: ReportChoice, startedOn: string, now: Date = new Date()): { range: ReportRange; body: StatementBody | null } {
  const today = dayKey(now);
  if (choice === "all") {
    const first = /^\d{4}-\d{2}-\d{2}$/.test(startedOn) && startedOn <= today ? startedOn : today;
    const range = { first, last: today };
    return { range, body: daysIn(range) <= 366 ? { period: "CUSTOM", from: first, to: today } : null };
  }
  const period = choice === "week" ? "THIS_WEEK" : choice === "month" ? "THIS_MONTH" : "LAST_MONTH";
  const r = reportRange(period, "", "", now);
  return { range: "range" in r ? r.range : { first: today, last: today }, body: { period } };
}

/** Business activity's filter (B1-BusinessActivity): All · Sales · Costs · Money in (put in) · Money out (taken out). */
export type ActivityFilter = "all" | "sales" | "costs" | "in" | "out";
export const KIND_OF_FILTER = { all: "ALL", sales: "SALE", costs: "COST", in: "CAPITAL_IN", out: "OWNER_DRAW" } as const satisfies Record<ActivityFilter, string>;

/** Each day's profit (sales less costs), from ALL the day's entries, whatever the filter shows. */
export function profitByDay(entries: readonly LocalEntry[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const e of entries) {
    if (e.deleted || !e.businessKind) continue;
    const day = dayKey(new Date(e.occurredAt));
    const sign = e.businessKind === "SALE" ? 1 : e.businessKind === "COST" ? -1 : 0;
    out.set(day, (out.get(day) ?? 0) + sign * e.amountKobo);
  }
  return out;
}
