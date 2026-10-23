import { describe, expect, it } from "vitest";
import { breakdown, busiestDay, changeFor, isFinished, leftOver, rangeLabel, sameWeekday, topShare, unitOf } from "./insights";

describe("change against the period before", () => {
  it("says nothing about a period that is still running (the week is not over, so less is expected)", () => {
    expect(changeFor("week", -60)).toEqual({ kind: "none" });
    expect(changeFor("month", 40)).toEqual({ kind: "none" });
  });
  it("compares a finished period, in plain direction", () => {
    expect(changeFor("last_week", -25)).toEqual({ kind: "less", percent: 25 });
    expect(changeFor("last_month", 12)).toEqual({ kind: "more", percent: 12 });
  });
  it("calls a tiny difference about the same", () => {
    expect(changeFor("last_week", 2)).toEqual({ kind: "same" });
    expect(changeFor("last_week", -1)).toEqual({ kind: "same" });
  });
  it("says nothing when there was nothing to compare with", () => expect(changeFor("last_week", null)).toEqual({ kind: "none" }));
  it("knows which periods are finished and their unit", () => {
    expect(isFinished("last_month")).toBe(true);
    expect(isFinished("week")).toBe(false);
    expect([unitOf("week"), unitOf("last_week"), unitOf("month"), unitOf("last_month")]).toEqual(["week", "week", "month", "month"]);
  });
});

describe("category breakdown", () => {
  const top = [
    { categoryId: "cat_food", name: "Food", spentKobo: 380_000, percentOfSpending: 38 },
    { categoryId: "cat_transport", name: "Transport", spentKobo: 250_000, percentOfSpending: 25 },
  ];
  it("adds an 'everything else' piece so the pieces make 100%", () => {
    const parts = breakdown(top, 1_000_000);
    expect(parts.map((p) => [p.name, Math.round(p.percent), p.isRest])).toEqual([["Food", 38, false], ["Transport", 25, false], ["", 37, true]]);
    expect(parts.reduce((s, p) => s + p.spentKobo, 0)).toBe(1_000_000);
  });
  it("has no rest piece when the top categories are everything", () => {
    expect(breakdown(top, 630_000).some((p) => p.isRest)).toBe(false);
  });
  it("is empty when nothing was spent, and ignores zero amounts", () => {
    expect(breakdown([], 0)).toEqual([]);
    expect(breakdown([{ categoryId: null, name: "Other", spentKobo: 0, percentOfSpending: 0 }], 100)).toEqual([expect.objectContaining({ isRest: true, spentKobo: 100 })]);
  });
});

describe("busiest day", () => {
  it("finds the day with the most spending", () => {
    const days = [{ date: "2026-10-12", expenseKobo: 100 }, { date: "2026-10-13", expenseKobo: 900 }, { date: "2026-10-14", expenseKobo: 300 }];
    expect(busiestDay(days)?.date).toBe("2026-10-13");
  });
  it("is null when nothing was spent, and picks the later day on a tie", () => {
    expect(busiestDay([{ date: "2026-10-12", expenseKobo: 0 }])).toBeNull();
    expect(busiestDay([{ date: "2026-10-12", expenseKobo: 500 }, { date: "2026-10-13", expenseKobo: 500 }])?.date).toBe("2026-10-13");
  });
});

describe("range label", () => {
  it("names a week inside one month, treating the end as exclusive", () => {
    expect(rangeLabel(new Date(2026, 9, 12).toISOString(), new Date(2026, 9, 19).toISOString())).toBe("12 to 18 Oct");
  });
  it("names a range across two months", () => {
    expect(rangeLabel(new Date(2026, 8, 28).toISOString(), new Date(2026, 9, 5).toISOString())).toBe("28 Sept to 4 Oct");
  });
});

describe("top share", () => {
  const top = [
    { categoryId: "cat_food", name: "Food", spentKobo: 380_000, percentOfSpending: 38 },
    { categoryId: "cat_transport", name: "Transport", spentKobo: 240_000, percentOfSpending: 24 },
    { categoryId: "cat_rent", name: "Rent", spentKobo: 100_000, percentOfSpending: 10 },
  ];
  it("adds up the biggest two", () => expect(topShare(top)).toEqual({ names: ["Food", "Transport"], percent: 62 }));
  it("copes with one category, and with none", () => {
    expect(topShare(top.slice(0, 1))).toEqual({ names: ["Food"], percent: 38 });
    expect(topShare([])).toBeNull();
    expect(topShare([{ categoryId: null, name: "Other", spentKobo: 0, percentOfSpending: 0 }])).toBeNull();
  });
});

describe("left over", () => {
  it("is money in minus money out, with its share of the money in", () => expect(leftOver(2_800_000, 1_415_000)).toEqual({ kobo: 1_385_000, percent: 49 }));
  it("can be negative without breaking", () => expect(leftOver(100_000, 150_000)).toEqual({ kobo: -50_000, percent: -50 }));
  it("has no percentage when nothing came in", () => expect(leftOver(0, 50_000)).toEqual({ kobo: -50_000, percent: null }));
});

describe("same weekday last week", () => {
  const thisWeek = [{ date: "2026-10-12", expenseKobo: 100 }, { date: "2026-10-13", expenseKobo: 200 }, { date: "2026-10-14", expenseKobo: 130_000 }, { date: "2026-10-15", expenseKobo: 0 }];
  const lastWeek = [{ date: "2026-10-05", expenseKobo: 5 }, { date: "2026-10-06", expenseKobo: 6 }, { date: "2026-10-07", expenseKobo: 410_000 }, { date: "2026-10-08", expenseKobo: 8 }];
  it("lines today up with the same day last week", () => {
    expect(sameWeekday(thisWeek, lastWeek, "2026-10-14")).toEqual({ date: "2026-10-14", thisKobo: 130_000, lastKobo: 410_000 });
  });
  it("is null when today is not in this week or last week has no such day", () => {
    expect(sameWeekday(thisWeek, lastWeek, "2026-11-01")).toBeNull();
    expect(sameWeekday(thisWeek, lastWeek.slice(0, 2), "2026-10-14")).toBeNull();
  });
});
