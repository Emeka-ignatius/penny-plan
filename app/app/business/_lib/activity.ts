import type { LocalEntry } from "@/lib/offline-sync/db";
import { matchesQuery, periodStart, type Period } from "../../activity/_lib/filters";

export type KindFilter = "ALL" | NonNullable<LocalEntry["businessKind"]>;

export interface BusinessFilters {
  period: Period;
  kind: KindFilter;
  query: string;
}

export const NO_BUSINESS_FILTERS: BusinessFilters = { period: "ALL", kind: "ALL", query: "" };

export const isFilteringBusiness = (f: BusinessFilters): boolean => f.period !== "ALL" || f.kind !== "ALL" || f.query.trim() !== "";

/** The business entries that match. Search looks in the note, what the row is called ("Stock", "Sale") and the amount. */
export function filterBusiness(entries: LocalEntry[], f: BusinessFilters, titleOf: (e: LocalEntry) => string, now: Date = new Date()): LocalEntry[] {
  const start = periodStart(f.period, now)?.getTime() ?? null;
  return entries.filter((e) => {
    if (e.deleted || !e.businessKind) return false; // a personal entry never shows here, whatever was handed in
    if (start !== null && Date.parse(e.occurredAt) < start) return false;
    if (f.kind !== "ALL" && e.businessKind !== f.kind) return false;
    return matchesQuery(e, f.query, titleOf(e));
  });
}

/** Sales and costs only: capital put in is not a sale and money taken out is not a cost. */
export function salesAndCosts(entries: LocalEntry[]): { salesKobo: number; costsKobo: number } {
  let salesKobo = 0;
  let costsKobo = 0;
  for (const e of entries) {
    if (e.businessKind === "SALE") salesKobo += e.amountKobo;
    else if (e.businessKind === "COST") costsKobo += e.amountKobo;
  }
  return { salesKobo, costsKobo };
}
