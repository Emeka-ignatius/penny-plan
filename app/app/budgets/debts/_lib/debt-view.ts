import { summarise } from "@/lib/debts/debt-math";
import type { DebtView } from "@/lib/offline-sync/debts";
import { sortOpenDebts } from "@/lib/offline-sync/debts";
import type { DebtsCopy } from "@/lib/messages/debts-copy";

/** What the page shows, worked out from the phone's own debts. Pure, so every case can be tested. */

const DAY_MS = 86_400_000;

/** "5 Dec", the way the rest of the app writes a day. */
export const shortDay = (day: string): string => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
};
const shortDate = (at: Date): string => at.toLocaleDateString("en-NG", { day: "numeric", month: "short" });

/** Whole days from today to a due day (negative once it has passed), counted on the calendar, not by clock hours. */
export function daysUntil(dueOn: string, now: Date = new Date()): number {
  const [y, m, d] = dueOn.split("-").map(Number);
  const due = Date.UTC(y, (m ?? 1) - 1, d ?? 1);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due - today) / DAY_MS);
}

/**
 * When it is due, said kindly: "Due today", "Due in 5 days", then the date for far-off days, and "Was due 3 Nov" once it has
 * passed (never "overdue"). Nothing when no date was set.
 */
export function dueLabel(dueOn: string | null, copy: Pick<DebtsCopy, "dueToday" | "dueTomorrow" | "dueIn" | "dueOn" | "duePast">, now: Date = new Date()): string | null {
  if (!dueOn) return null;
  const days = daysUntil(dueOn, now);
  if (days < 0) return copy.duePast(shortDay(dueOn));
  if (days === 0) return copy.dueToday;
  if (days === 1) return copy.dueTomorrow;
  if (days <= 30) return copy.dueIn(days);
  return copy.dueOn(shortDay(dueOn));
}

/** How far through the debt the person is, 0 to 100, rounded down so "100% paid" is only ever true. */
export const paidPercent = (paidKobo: number, totalKobo: number): number => (totalKobo <= 0 ? 0 : Math.max(0, Math.min(100, Math.floor((paidKobo / totalKobo) * 100))));

export interface GroupedDebts {
  open: DebtView[];
  cleared: DebtView[];
  forgiven: DebtView[];
}

/** Open ones the way the spec lists them (earliest due date, then the smallest left); cleared newest first; forgiven by name. */
export function groupDebts(views: DebtView[]): GroupedDebts {
  const by = (status: string) => views.filter((v) => v.figures.status === status);
  return {
    open: sortOpenDebts(by("OPEN")),
    cleared: by("CLEARED").sort((a, b) => (b.figures.clearedAt?.getTime() ?? 0) - (a.figures.clearedAt?.getTime() ?? 0)),
    forgiven: by("FORGIVEN").sort((a, b) => a.debt.personName.localeCompare(b.debt.personName)),
  };
}

export interface PageSummary {
  owedKobo: number;
  paidKobo: number;
  remainingKobo: number;
  openCount: number;
  /** debts that were cleared in the last seven days */
  clearedThisWeek: number;
}

export function pageSummary(views: DebtView[], now: Date = new Date()): PageSummary {
  const s = summarise(views.map((v) => v.figures));
  const weekAgo = now.getTime() - 7 * DAY_MS;
  const clearedThisWeek = views.filter((v) => v.figures.status === "CLEARED" && v.figures.clearedAt && v.figures.clearedAt.getTime() >= weekAgo).length;
  return { owedKobo: s.owedKobo, paidKobo: s.paidKobo, remainingKobo: s.remainingKobo, openCount: s.openCount, clearedThisWeek };
}

const nameKey = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

/** An open debt with the same name (ignoring case and spacing): the screen offers "Add to it" instead of a second one. */
export const findOpenSameName = (views: DebtView[], name: string): DebtView | null => {
  const key = nameKey(name);
  return key ? (views.find((v) => v.figures.status === "OPEN" && nameKey(v.debt.personName) === key) ?? null) : null;
};

/** Debts that are cleared and whose "cleared" moment was never shown (here or on another phone). */
export const needingMoment = (views: DebtView[]): DebtView[] => views.filter((v) => v.figures.status === "CLEARED" && !v.debt.celebratedAt);

/** True when there is at least one cleared debt and nothing is left open: the bigger moment. */
export const everythingCleared = (views: DebtView[]): boolean => {
  const { open, cleared } = groupDebts(views);
  return open.length === 0 && cleared.length > 0;
};

/** The day a debt was cleared, as the list shows it. */
export const clearedDay = (v: DebtView): string | null => (v.figures.clearedAt ? shortDate(v.figures.clearedAt) : null);
