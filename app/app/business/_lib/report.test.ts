import { describe, expect, it } from "vitest";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { BUSINESS_READ_LIMIT } from "./business-home";
import { daysIn, rangeWords, reportFigures, reportRange } from "./report";

const NOW = new Date(2026, 11, 9, 14, 30); // Wednesday 9 Dec 2026
const at = (month: number, day: number, hour = 10) => new Date(2026, month, day, hour).toISOString();

let n = 0;
const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: `r${++n}`, type: "INCOME", amountKobo: 100, categoryId: null, accountId: null, occurredAt: at(11, 9), note: null, counterparty: null,
  source: "MANUAL", confidence: null, businessKind: "SALE", businessCategory: null, clientUpdatedAt: at(11, 9), deleted: false, synced: true, ...over,
});
const cost = (category: NonNullable<LocalEntry["businessCategory"]>, amountKobo: number, over: Partial<LocalEntry> = {}) =>
  entry({ type: "EXPENSE", businessKind: "COST", businessCategory: category, amountKobo, ...over });

const range = (choice: Parameters<typeof reportRange>[0], from = "", to = "") => {
  const r = reportRange(choice, from, to, NOW);
  if ("problem" in r) throw new Error(r.problem);
  return r.range;
};

describe("the days a report covers (the same days the emailed PDF covers)", () => {
  it("this week runs from Monday to today", () => expect(range("THIS_WEEK")).toEqual({ first: "2026-12-07", last: "2026-12-09" }));
  it("last week is the Monday to Sunday before", () => expect(range("LAST_WEEK")).toEqual({ first: "2026-11-30", last: "2026-12-06" }));
  it("this month runs from the 1st to today", () => expect(range("THIS_MONTH")).toEqual({ first: "2026-12-01", last: "2026-12-09" }));
  it("last month is the whole month before, across a year end too", () => {
    expect(range("LAST_MONTH")).toEqual({ first: "2026-11-01", last: "2026-11-30" });
    const january = reportRange("LAST_MONTH", "", "", new Date(2027, 0, 15));
    expect(january).toEqual({ range: { first: "2026-12-01", last: "2026-12-31" } });
  });
  it("on a Monday this week is just today, and on a Sunday this week still starts on the Monday before", () => {
    expect(reportRange("THIS_WEEK", "", "", new Date(2026, 11, 7))).toEqual({ range: { first: "2026-12-07", last: "2026-12-07" } });
    expect(reportRange("THIS_WEEK", "", "", new Date(2026, 11, 13))).toEqual({ range: { first: "2026-12-07", last: "2026-12-13" } });
  });
  it("your own dates: both needed, in order, at most a year, never starting in the future, and never running past today", () => {
    expect(reportRange("CUSTOM", "", "", NOW)).toEqual({ problem: "pickDates" });
    expect(reportRange("CUSTOM", "2026-12-05", "2026-12-01", NOW)).toEqual({ problem: "datesOrder" });
    expect(reportRange("CUSTOM", "2025-01-01", "2026-12-01", NOW)).toEqual({ problem: "datesOrder" });
    expect(reportRange("CUSTOM", "2026-12-10", "2026-12-20", NOW)).toEqual({ problem: "futureStart" });
    expect(range("CUSTOM", "2026-12-05", "2026-12-20")).toEqual({ first: "2026-12-05", last: "2026-12-09" });
  });
  it("says the days in words, as the PDF does", () => {
    expect(rangeWords({ first: "2026-12-01", last: "2026-12-09" })).toBe("1 Dec 2026 to 9 Dec 2026");
    expect(rangeWords({ first: "2026-12-09", last: "2026-12-09" })).toBe("9 Dec 2026");
    expect(daysIn({ first: "2026-12-01", last: "2026-12-09" })).toBe(9);
  });
});

describe("what the Report works out on the phone", () => {
  const spec = [
    entry({ amountKobo: 4_500_000 }),
    cost("STOCK", 2_000_000),
    cost("PACKAGING", 300_000),
    cost("TRANSPORT", 400_000),
  ];

  it("the spec's day: gross 22,000, net 18,000, margin 40%, cost of goods 23,000, running costs 4,000", () => {
    const f = reportFigures(spec, range("THIS_MONTH"), null);
    expect(f.period).toMatchObject({ salesKobo: 4_500_000, costOfGoodsKobo: 2_300_000, operatingCostsKobo: 400_000, grossProfitKobo: 2_200_000, netProfitKobo: 1_800_000, marginPercent: 40 });
    expect(f.isEmpty).toBe(false);
    expect(f.complete).toBe(true);
  });

  it("counts only the days asked for: last month's entry is not in this month's report, and is in last month's", () => {
    const entries = [entry({ amountKobo: 900_000, occurredAt: at(10, 20) }), entry({ amountKobo: 500_000 })];
    expect(reportFigures(entries, range("THIS_MONTH"), null).period.salesKobo).toBe(500_000);
    expect(reportFigures(entries, range("LAST_MONTH"), null).period.salesKobo).toBe(900_000);
  });

  it("a range with nothing in it is empty, and says so", () => {
    expect(reportFigures(spec, range("LAST_MONTH"), null).isEmpty).toBe(true);
  });

  it("a day with only capital or money taken out is not empty, but has no best or lowest day", () => {
    const f = reportFigures([entry({ businessKind: "CAPITAL_IN", amountKobo: 1_000_000 })], range("THIS_MONTH"), null);
    expect(f.isEmpty).toBe(false);
    expect(f.period.bestDay).toBeNull();
    expect(f.period.capitalInKobo).toBe(1_000_000);
  });

  it("the cash estimate is for right now, whatever days are picked: opening 50,000 + capital 200,000 + sales 45,000 - costs 27,000 - taken out 10,000 = 258,000", () => {
    const entries = [
      entry({ businessKind: "CAPITAL_IN", amountKobo: 20_000_000, occurredAt: at(8, 1) }),
      entry({ amountKobo: 4_500_000 }),
      cost("STOCK", 2_700_000),
      entry({ type: "EXPENSE", businessKind: "OWNER_DRAW", amountKobo: 1_000_000 }),
    ];
    for (const choice of ["THIS_WEEK", "THIS_MONTH", "LAST_MONTH"] as const) expect(reportFigures(entries, range(choice), 5_000_000).allTime?.cashEstimateKobo).toBe(25_800_000);
  });

  it("never counts personal money: an entry with no business kind is not in it", () => {
    const f = reportFigures([entry({ businessKind: null, amountKobo: 9_999_999 }), entry({ amountKobo: 100 })], range("THIS_MONTH"), null);
    expect(f.period.salesKobo).toBe(100);
  });

  it("a deleted entry is not in it", () => {
    expect(reportFigures([entry({ amountKobo: 100 }), entry({ amountKobo: 700, deleted: true })], range("THIS_MONTH"), null).period.salesKobo).toBe(100);
  });

  it("an entry logged an hour before midnight is on that day, not the next", () => {
    const late = entry({ amountKobo: 100, occurredAt: new Date(2026, 11, 6, 23, 30).toISOString() });
    expect(reportFigures([late], { first: "2026-12-06", last: "2026-12-06" }, null).period.salesKobo).toBe(100);
    expect(reportFigures([late], { first: "2026-12-07", last: "2026-12-07" }, null).period.salesKobo).toBe(0);
  });

  it("at the read limit it says the figures may be short, unless the days picked start after the oldest entry read", () => {
    const many = Array.from({ length: BUSINESS_READ_LIMIT }, (_, i) => entry({ amountKobo: 1, occurredAt: new Date(2026, 11, 9, 10, 0, 0, 0 - i).toISOString() }));
    many[many.length - 1] = entry({ amountKobo: 1, occurredAt: at(10, 3) }); // the oldest one read is on 3 Nov
    expect(reportFigures(many, range("LAST_MONTH"), null)).toMatchObject({ complete: false, allTime: null });
    expect(reportFigures(many, range("THIS_MONTH"), null).complete).toBe(true);
    expect(reportFigures(many.slice(0, 50), range("LAST_MONTH"), null).complete).toBe(true);
  });
});
