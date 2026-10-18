import { describe, expect, it } from "vitest";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { frequentEntries } from "./frequent";
import { paceOf } from "./pace";

const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: Math.random().toString(36).slice(2), type: "EXPENSE", amountKobo: 10_000, categoryId: "cat_food", accountId: null,
  occurredAt: "2026-10-14T10:00:00.000Z", note: null, counterparty: null, source: "MANUAL", confidence: null,
  clientUpdatedAt: "2026-10-14T10:00:00.000Z", deleted: false, synced: true, ...over,
});

describe("frequent entries", () => {
  it("lists what is repeated, most often first, and ignores one-offs", () => {
    const list = [
      entry({ amountKobo: 10_000, categoryId: "cat_food" }),
      entry({ amountKobo: 10_000, categoryId: "cat_food" }),
      entry({ amountKobo: 10_000, categoryId: "cat_food" }),
      entry({ amountKobo: 30_000, categoryId: "cat_transport_bus" }),
      entry({ amountKobo: 30_000, categoryId: "cat_transport_bus" }),
      entry({ amountKobo: 99_900, categoryId: "cat_rent" }),
    ];
    expect(frequentEntries(list).map((f) => [f.categoryId, f.amountKobo, f.count])).toEqual([["cat_food", 10_000, 3], ["cat_transport_bus", 30_000, 2]]);
  });

  it("keeps expenses and income apart, skips deleted entries, and caps the list", () => {
    const list = [
      entry({ type: "INCOME", categoryId: "cat_business_sales" }), entry({ type: "INCOME", categoryId: "cat_business_sales" }),
      entry({ deleted: true }), entry({ deleted: true }),
      ...[1, 2, 3, 4, 5].flatMap((n) => [entry({ amountKobo: n * 1000, categoryId: `cat_k${n}` }), entry({ amountKobo: n * 1000, categoryId: `cat_k${n}` })]),
    ];
    const result = frequentEntries(list);
    expect(result).toHaveLength(4);
    expect(result.some((f) => f.amountKobo === 10_000 && f.categoryId === "cat_food")).toBe(false);
    expect(frequentEntries([entry({ type: "INCOME" }), entry({ type: "EXPENSE" })])).toEqual([]);
  });

  it("uses the most recent note for the label", () => {
    const list = [entry({ note: "old", occurredAt: "2026-10-01T10:00:00.000Z" }), entry({ note: "pure water", occurredAt: "2026-10-10T10:00:00.000Z" })];
    expect(frequentEntries(list)[0].note).toBe("pure water");
  });
});

describe("pace", () => {
  const week = { periodStart: "2026-10-12T00:00:00.000Z", periodEnd: "2026-10-19T00:00:00.000Z", amountKobo: 700_000 };
  const midweek = Date.parse("2026-10-15T12:00:00.000Z"); // 50% of the week gone

  it("is on track when spending matches the days passed", () => expect(paceOf({ ...week, remainingKobo: 350_000, now: midweek })).toBe("on_track"));
  it("is on track when under pace", () => expect(paceOf({ ...week, remainingKobo: 600_000, now: midweek })).toBe("on_track"));
  it("is a bit ahead when well over pace", () => expect(paceOf({ ...week, remainingKobo: 100_000, now: midweek })).toBe("ahead"));
  it("allows a small cushion", () => expect(paceOf({ ...week, remainingKobo: 300_000, now: midweek })).toBe("on_track"));
  it("says nothing without a real budget", () => expect(paceOf({ ...week, amountKobo: 0, remainingKobo: 0, now: midweek })).toBeNull());
});
