import { describe, expect, it } from "vitest";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { appendChip, quickChips } from "./quick-chips";

const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: Math.random().toString(36).slice(2), type: "EXPENSE", amountKobo: 10_000, categoryId: "cat_food", accountId: null,
  occurredAt: "2026-10-14T10:00:00.000Z", note: null, counterparty: null, source: "MANUAL", confidence: null,
  clientUpdatedAt: "2026-10-14T10:00:00.000Z", deleted: false, synced: true, ...over,
});
const names = (id: string) => ({ cat_food: "Food", cat_transport: "Transport", cat_airtime_data: "Airtime & data", cat_transport_bus: "Bus", cat_rent: "Rent" })[id as "cat_food"] ?? null;

describe("quick chips", () => {
  it("offers starter categories, never made-up amounts, when there is no history", () => {
    const chips = quickChips([], names);
    expect(chips.map((c) => c.label)).toEqual(["Food", "Transport", "Airtime & data", "Yesterday"]);
    expect(chips.some((c) => c.id.startsWith("amount-"))).toBe(false);
  });

  it("puts the person's repeated amounts and most-used categories first", () => {
    const history = [
      entry({ amountKobo: 450_000, categoryId: "cat_transport_bus" }), entry({ amountKobo: 450_000, categoryId: "cat_transport_bus" }),
      entry({ amountKobo: 450_000, categoryId: "cat_transport_bus" }), entry({ amountKobo: 20_000, categoryId: "cat_food" }), entry({ amountKobo: 20_000, categoryId: "cat_food" }),
      entry({ amountKobo: 99_900, categoryId: "cat_rent" }),
    ];
    const chips = quickChips(history, names);
    expect(chips.slice(0, 2).map((c) => c.label)).toEqual(["₦4,500", "₦200"]);
    expect(chips.filter((c) => c.id.startsWith("cat-")).slice(0, 2).map((c) => c.label)).toEqual(["Bus", "Food"]);
    expect(chips.at(-1)?.id).toBe("yesterday");
  });

  it("ignores income, deleted entries, and categories the reader has no safe word for", () => {
    const history = [entry({ type: "INCOME", amountKobo: 5_000_000, categoryId: "cat_food" }), entry({ type: "INCOME", amountKobo: 5_000_000 }), entry({ deleted: true, amountKobo: 7_000 }), entry({ deleted: true, amountKobo: 7_000 }), entry({ categoryId: "cat_other_expense" }), entry({ categoryId: "cat_other_expense" })];
    const chips = quickChips(history, names);
    expect(chips.some((c) => c.id.startsWith("amount-5000000") || c.id === "amount-7000")).toBe(false);
    expect(chips.some((c) => c.id.includes("other"))).toBe(false);
  });

  it("gives amounts in plain digits the reader understands", () => {
    const chips = quickChips([entry({ amountKobo: 150_050 }), entry({ amountKobo: 150_050 })], names);
    expect(chips[0]).toMatchObject({ label: "₦1,500.50", append: "1500.50" });
  });
});

describe("appendChip", () => {
  const chip = { id: "c", label: "Food", append: "food" };
  it("adds with one space and does not repeat a word", () => {
    expect(appendChip("", chip)).toBe("food");
    expect(appendChip("rice 4500 ", chip)).toBe("rice 4500 food");
    expect(appendChip("rice food", chip)).toBe("rice food");
  });
});
