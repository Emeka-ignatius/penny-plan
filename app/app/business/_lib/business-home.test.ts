import { describe, expect, it } from "vitest";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { BUSINESS_READ_LIMIT, homeFigures, toMathEntries } from "./business-home";

const NOW = new Date(2026, 11, 9, 14, 30); // 9 Dec 2026
const at = (month: number, day: number, hour = 10) => new Date(2026, month, day, hour).toISOString();

let n = 0;
const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: `e${++n}`, type: "INCOME", amountKobo: 100, categoryId: null, accountId: null, occurredAt: at(11, 9), note: null, counterparty: null,
  source: "MANUAL", confidence: null, businessKind: "SALE", businessCategory: null, clientUpdatedAt: at(11, 9), deleted: false, synced: true, ...over,
});

describe("what the Business home works out on the phone", () => {
  it("is empty with nothing logged, and says so", () => {
    const f = homeFigures([], null, NOW);
    expect(f.isEmpty).toBe(true);
    expect(f.month.netProfitKobo).toBe(0);
    expect(f.month.marginPercent).toBeNull(); // no sales: no margin, no divide by zero
    expect(f.recent).toEqual([]);
    expect(f.allTime).toMatchObject({ cashEstimateKobo: 0, earnedBackKobo: null });
  });

  it("the spec's day: sales 45,000, stock 20,000, packaging 3,000, transport 4,000 is a profit of 18,000 and a margin of 40%", () => {
    const f = homeFigures(
      [
        entry({ amountKobo: 4_500_000 }),
        entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK", amountKobo: 2_000_000 }),
        entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "PACKAGING", amountKobo: 300_000 }),
        entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "TRANSPORT", amountKobo: 400_000 }),
      ],
      null,
      NOW,
    );
    expect(f.month).toMatchObject({ salesKobo: 4_500_000, grossProfitKobo: 2_200_000, netProfitKobo: 1_800_000, marginPercent: 40 });
    expect(f.month.costsByCategory.map((c) => c.category)).toEqual(["STOCK", "TRANSPORT", "PACKAGING"]);
    expect(f.lossMonth).toBe(false);
  });

  it("the spec's cash estimate: opening 50,000 + capital 200,000 + sales 45,000 - costs 27,000 - taken out 10,000 = 258,000", () => {
    const f = homeFigures(
      [
        entry({ businessKind: "CAPITAL_IN", amountKobo: 20_000_000, occurredAt: at(8, 1) }), // an older month: in the cash, not in this month's profit
        entry({ amountKobo: 4_500_000 }),
        entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK", amountKobo: 2_700_000 }),
        entry({ type: "EXPENSE", businessKind: "OWNER_DRAW", amountKobo: 1_000_000 }),
      ],
      5_000_000,
      NOW,
    );
    expect(f.allTime).toMatchObject({ cashEstimateKobo: 25_800_000, capitalInKobo: 20_000_000, earnedBackKobo: 1_800_000 });
    expect(f.month).toMatchObject({ netProfitKobo: 1_800_000, capitalInKobo: 0, withdrawalsKobo: 1_000_000 });
  });

  it("a month where costs are higher than sales is a loss month, never hidden", () => {
    const f = homeFigures([entry({ amountKobo: 100_000 }), entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "RENT", amountKobo: 500_000 })], null, NOW);
    expect(f.lossMonth).toBe(true);
    expect(f.month.netProfitKobo).toBe(-400_000);
  });

  it("this month starts on the 1st, and last month's entries stay out of it but in the 30 days if they fall in them", () => {
    const f = homeFigures([entry({ amountKobo: 700, occurredAt: at(10, 25) }), entry({ amountKobo: 300, occurredAt: at(11, 2) })], null, NOW);
    expect(f.month.salesKobo).toBe(300);
    expect(f.thirtyDays).toHaveLength(30);
    expect(f.thirtyDays.at(-1)?.day).toBe("2026-12-09");
    expect(f.thirtyDays[0]?.day).toBe("2026-11-10");
    expect(f.thirtyDays.reduce((s, d) => s + d.salesKobo, 0)).toBe(1_000);
  });

  it("leaves out deleted entries, and keeps a night-time sale on the day the person saw", () => {
    const m = toMathEntries([entry({ deleted: true, amountKobo: 999 }), entry({ amountKobo: 5, occurredAt: new Date(2026, 11, 9, 23, 50).toISOString() })]);
    expect(m).toEqual([{ kind: "SALE", category: null, amountKobo: 5, day: "2026-12-09" }]);
  });

  it("lists the newest few business entries, and never a personal one", () => {
    const rows = Array.from({ length: 12 }, (_, i) => entry({ id: `b${i}` }));
    const f = homeFigures([entry({ id: "p", businessKind: null, type: "EXPENSE" }), ...rows], null, NOW);
    expect(f.recent).toHaveLength(8);
    expect(f.recent.some((e) => e.id === "p")).toBe(false);
    expect(f.isEmpty).toBe(false);
  });

  it("hides the all-time lines rather than guess when the phone may not hold every entry", () => {
    const many = Array.from({ length: BUSINESS_READ_LIMIT }, () => entry({ amountKobo: 1 }));
    expect(homeFigures(many, null, NOW).allTime).toBeNull();
  });
  it("never counts personal money: a diary of both kinds gives the figures of the business alone", () => {
    const business = [entry({ amountKobo: 4_500_000 }), entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK", amountKobo: 2_000_000 })];
    const personal = [entry({ businessKind: null, type: "EXPENSE", amountKobo: 9_900_000, categoryId: "cat_food" }), entry({ businessKind: null, type: "INCOME", amountKobo: 7_700_000 })];
    const mixed = homeFigures([...personal, ...business], 1_000, NOW);
    expect(mixed).toEqual({ ...homeFigures(business, 1_000, NOW), recent: mixed.recent });
    expect(mixed.recent.map((e) => e.businessKind)).toEqual(["SALE", "COST"]);
  });
});

describe("the list behind Show more", () => {
  it("holds every business entry that is not deleted, newest first, and never a personal one", () => {
    const entries = [
      entry({ amountKobo: 300 }),
      entry({ amountKobo: 200, businessKind: null, businessCategory: null }), // personal
      entry({ amountKobo: 400, deleted: true }),
      ...Array.from({ length: 12 }, (_, i) => entry({ amountKobo: 1000 + i })),
    ];
    const f = homeFigures(entries, null, NOW);
    expect(f.list.map((e) => e.amountKobo)).toEqual([300, ...Array.from({ length: 12 }, (_, i) => 1000 + i)]);
    expect(f.recent).toHaveLength(8); // the first screen still shows a few
    expect(f.recent).toEqual(f.list.slice(0, 8));
  });
});
