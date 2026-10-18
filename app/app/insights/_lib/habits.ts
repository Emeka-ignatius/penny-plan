import { frequentEntries } from "@/app/app/_lib/home/frequent";
import type { HomeCopy } from "@/lib/messages/copy";
import { formatNaira } from "@/lib/money";
import type { LocalEntry } from "@/lib/offline-sync/db";
import type { InsightsPeriod } from "./insights";

export interface HabitItem {
  id: string;
  text: string;
  /** the entries behind it, in Activity */
  href?: string;
}

export interface HabitInput {
  copy: HomeCopy;
  period: InsightsPeriod;
  /** this person's entries inside the period, from this phone */
  entriesInPeriod: LocalEntry[];
  nameOf: (id: string | null) => string | null;
  /** POS and bank charges in the period, from the API (so it matches the rest of the page) */
  chargesTotalKobo: number;
  chargesCount: number;
  /** this week only: days logged against the goal */
  logging: { logged: number; target: number } | null;
  /** a running period with a budget: how the spending compares with the days gone */
  pace: { state: "ahead" | "on_track" | null; leftKobo: number; daysLeft: number } | null;
}

const ACTIVITY_PERIOD: Partial<Record<InsightsPeriod, string>> = { week: "WEEK", month: "MONTH" };
const CHARGES = "cat_pos_bank_charges";

/** Where "See these entries" leads: Activity, already filtered. Last week and last month have no Activity period. */
export function activityHref(period: InsightsPeriod, categoryId?: string): string {
  const params = new URLSearchParams();
  const p = ACTIVITY_PERIOD[period];
  if (p) params.set("period", p);
  if (categoryId) params.set("category", categoryId);
  const query = params.toString();
  return query ? `/app/activity?${query}` : "/app/activity";
}

/**
 * Things in the person's own numbers that are worth a look, each one a plain fact with a way to see the entries. No
 * predictions and no promised savings: only what was logged, and what that adds up to.
 */
export function buildHabits(i: HabitInput, limit = 3): HabitItem[] {
  const { copy } = i;
  const when = copy.whenWords[i.period];
  const items: HabitItem[] = [];

  if (i.chargesCount > 0) {
    items.push({ id: "charges", text: `${copy.chargesLine(formatNaira(i.chargesTotalKobo), i.chargesCount, when)} ${copy.chargesAdvice}`, href: activityHref(i.period, CHARGES) });
  }

  const repeated = frequentEntries(i.entriesInPeriod.filter((e) => e.type === "EXPENSE"), { limit: 1, minCount: 3 })[0];
  if (repeated) {
    const label = i.nameOf(repeated.categoryId) ?? repeated.note ?? "this";
    items.push({
      id: "repeated",
      text: copy.habitRepeated(label, formatNaira(repeated.amountKobo), repeated.count, formatNaira(repeated.amountKobo * repeated.count), when),
      href: activityHref(i.period, repeated.categoryId ?? undefined),
    });
  }

  if (i.pace?.state === "ahead") items.push({ id: "pace", text: copy.habitAhead(formatNaira(Math.max(0, i.pace.leftKobo)), i.pace.daysLeft), href: "/app/budgets" });

  if (i.logging && i.logging.logged < i.logging.target) items.push({ id: "logging", text: copy.habitLogging(i.logging.logged, i.logging.target) });

  return items.slice(0, limit);
}
