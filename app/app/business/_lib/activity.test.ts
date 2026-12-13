import { describe, expect, it } from "vitest";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { NO_BUSINESS_FILTERS, filterBusiness, isFilteringBusiness, salesAndCosts } from "./activity";

const now = new Date(2026, 11, 16, 12); // a Wednesday
const entry = (id: string, over: Partial<LocalEntry>): LocalEntry =>
  ({ id, type: "EXPENSE", amountKobo: 1_000_00, occurredAt: new Date(2026, 11, 16, 9).toISOString(), deleted: false, synced: true, ...over }) as LocalEntry;
const sale = entry("sale", { type: "INCOME", businessKind: "SALE", amountKobo: 15_000_00, note: "5 packs" });
const cost = entry("cost", { businessKind: "COST", businessCategory: "UTILITIES", amountKobo: 6_000_00, note: "gas" });
const capital = entry("capital", { type: "INCOME", businessKind: "CAPITAL_IN", amountKobo: 50_000_00, occurredAt: new Date(2026, 10, 2).toISOString() });
const taken = entry("taken", { businessKind: "OWNER_DRAW", amountKobo: 2_000_00 });
const personal = entry("personal", { note: "gas" });
const gone = entry("gone", { businessKind: "SALE", type: "INCOME", deleted: true });
const all = [sale, cost, capital, taken, personal, gone];
const titles: Record<string, string> = { sale: "Sale", cost: "Utilities", capital: "Capital put in", taken: "Taken out" };
const ids = (over: Partial<typeof NO_BUSINESS_FILTERS>) => filterBusiness(all, { ...NO_BUSINESS_FILTERS, ...over }, (e) => titles[e.id] ?? "", now).map((e) => e.id);

describe("Business activity", () => {
  it("lists business entries only, never a personal or a deleted one", () => {
    expect(ids({})).toEqual(["sale", "cost", "capital", "taken"]);
  });
  it("narrows by kind", () => {
    expect(ids({ kind: "SALE" })).toEqual(["sale"]);
    expect(ids({ kind: "CAPITAL_IN" })).toEqual(["capital"]);
    expect(ids({ kind: "OWNER_DRAW" })).toEqual(["taken"]);
  });
  it("narrows by period", () => {
    expect(ids({ period: "MONTH" })).toEqual(["sale", "cost", "taken"]);
  });
  it("searches the note, the row's name and the amount, and still never finds a personal entry", () => {
    expect(ids({ query: "gas" })).toEqual(["cost"]);
    expect(ids({ query: "utilities" })).toEqual(["cost"]);
    expect(ids({ query: "15,000" })).toEqual(["sale"]);
  });
  it("counts only sales and costs in the totals: capital is not a sale, money taken out is not a cost", () => {
    expect(salesAndCosts([sale, cost, capital, taken])).toEqual({ salesKobo: 15_000_00, costsKobo: 6_000_00 });
  });
  it("knows when a filter is on", () => {
    expect(isFilteringBusiness(NO_BUSINESS_FILTERS)).toBe(false);
    expect(isFilteringBusiness({ ...NO_BUSINESS_FILTERS, kind: "COST" })).toBe(true);
  });
});
