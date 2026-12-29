import { describe, expect, it } from "vitest";
import { barTone, exists, fillPercent, groupBudgets, nairaText, takenOverall, type Budget } from "./budgets";

const b = (over: Partial<Budget>): Budget => ({
  id: Math.random().toString(36).slice(2), categoryId: null, categoryName: null, period: "WEEK", amountKobo: 1_000_000, spentKobo: 0, remainingKobo: 1_000_000, percentUsed: 0, status: "on_track",
  periodStart: "2026-10-12T00:00:00.000Z", periodEnd: "2026-10-19T00:00:00.000Z", daysLeft: 3, ...over,
});

describe("grouping budgets", () => {
  it("puts overall limits apart from category ones, weekly first", () => {
    const month = b({ id: "m", period: "MONTH" });
    const week = b({ id: "w" });
    const food = b({ id: "f", categoryId: "cat_food", categoryName: "Food" });
    const { overall, categories } = groupBudgets([month, food, week]);
    expect(overall.map((x) => x.id)).toEqual(["w", "m"]);
    expect(categories.map((x) => x.id)).toEqual(["f"]);
  });

  it("lists the most used category first, then by name", () => {
    const list = [
      b({ id: "a", categoryId: "c1", categoryName: "Transport", percentUsed: 40 }),
      b({ id: "b", categoryId: "c2", categoryName: "Food", percentUsed: 95 }),
      b({ id: "c", categoryId: "c3", categoryName: "Airtime", percentUsed: 40 }),
    ];
    expect(groupBudgets(list).categories.map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
});

describe("the bar", () => {
  it("never draws outside the track, even when over", () => {
    expect(fillPercent({ percentUsed: 140 })).toBe(100);
    expect(fillPercent({ percentUsed: -3 })).toBe(0);
    expect(fillPercent({ percentUsed: 62.4 })).toBe(62);
  });
  it("turns amber from 80% and is never red", () => {
    expect(barTone("on_track")).toBe("brand");
    expect(barTone("near")).toBe("warning");
    expect(barTone("over")).toBe("warning");
  });
});

describe("what is already set", () => {
  const list = [b({ period: "WEEK" }), b({ categoryId: "cat_food", period: "MONTH" })];
  it("knows which overall periods are taken", () => expect([...takenOverall(list)]).toEqual(["WEEK"]));
  it("knows a category and period pair already has a budget", () => {
    expect(exists(list, "cat_food", "MONTH")).toBe(true);
    expect(exists(list, "cat_food", "WEEK")).toBe(false);
    expect(exists(list, null, "WEEK")).toBe(true);
  });
});

describe("amount box text", () => {
  it("shows naira, not kobo", () => {
    expect(nairaText(1_000_000)).toBe("10000");
    expect(nairaText(150_050)).toBe("1500.5");
  });
});

import { countFilters, matchesFilter, perDayKobo, startsAgain, tipFor } from "./budgets";

describe("filters", () => {
  const list = [b({ status: "on_track" }), b({ status: "near" }), b({ status: "over" })];
  it("counts what is fine and what needs a look", () => expect(countFilters(list)).toEqual({ ALL: 3, ON_TRACK: 1, LOOK: 2 }));
  it("treats near and over as needing a look", () => {
    expect(matchesFilter({ status: "near" }, "LOOK")).toBe(true);
    expect(matchesFilter({ status: "on_track" }, "LOOK")).toBe(false);
  });
});

describe("a day's pace", () => {
  it("splits what is left over the days left", () => expect(perDayKobo({ remainingKobo: 960_000, daysLeft: 3 })).toBe(320_000));
  it("shows a day's share in whole naira, rounded down, never a little more than there is", () => expect(perDayKobo({ remainingKobo: 2_000_000, daysLeft: 7 })).toBe(285_700));
  it("says nothing once the money or the days are gone", () => {
    expect(perDayKobo({ remainingKobo: -100, daysLeft: 3 })).toBeNull();
    expect(perDayKobo({ remainingKobo: 5_000, daysLeft: 0 })).toBeNull();
  });
});

describe("the tip", () => {
  it("is empty with no budgets", () => expect(tipFor([])).toBeNull());
  it("picks the category closest to its limit, over before near", () => {
    const food = b({ categoryId: "f", categoryName: "Food", percentUsed: 85, status: "near" });
    const bus = b({ categoryId: "t", categoryName: "Transport", percentUsed: 120, status: "over" });
    expect(tipFor([food, bus])).toEqual({ kind: "over", budget: bus });
    expect(tipFor([food])).toEqual({ kind: "near", budget: food });
  });
  it("is steady when everything is comfortable", () => expect(tipFor([b({ categoryId: "f", percentUsed: 30 })])).toEqual({ kind: "steady" }));
});

describe("when it starts again", () => {
  it("names the day for a week and the date for a month", () => {
    expect(startsAgain({ period: "WEEK", periodEnd: "2026-10-19T00:00:00.000Z" })).toBe("Monday");
    expect(startsAgain({ period: "MONTH", periodEnd: "2026-11-01T00:00:00.000Z" })).toBe("1 November");
  });
  it("still says Monday when the API's end is an hour before midnight in UTC (Lagos)", () => {
    expect(startsAgain({ period: "WEEK", periodEnd: "2026-10-18T23:00:00.000Z" })).toBe("Monday");
  });
});

import { quickRaises, todayLabel } from "./budgets";

describe("today label", () => {
  it("names the weekday in a week and the date in a month", () => {
    const wed = new Date(2026, 9, 14, 10);
    expect(todayLabel("WEEK", wed)).toBe("Wed");
    expect(todayLabel("MONTH", wed)).toBe("14 Oct");
  });
});

describe("quick raises", () => {
  it("offers small steps for a week", () => expect(quickRaises({ period: "WEEK", amountKobo: 2_000_000, spentKobo: 500_000 })).toEqual([2_100_000, 2_500_000]));
  it("offers bigger steps for a month", () => expect(quickRaises({ period: "MONTH", amountKobo: 5_000_000, spentKobo: 0 })).toEqual([5_500_000, 6_000_000]));
  it("when over, every choice covers what was spent (rounded up to the next 1,000 naira), smallest first", () => {
    expect(quickRaises({ period: "WEEK", amountKobo: 2_000_000, spentKobo: 3_000_000 })).toEqual([3_000_000, 3_500_000, 4_000_000]);
    expect(quickRaises({ period: "WEEK", amountKobo: 2_000_000, spentKobo: 3_000_050 })).toEqual([3_100_000, 3_600_000, 4_100_000]);
    expect(quickRaises({ period: "MONTH", amountKobo: 5_000_000, spentKobo: 8_000_000 })).toEqual([8_000_000, 9_000_000, 10_000_000]);
  });
});

import { activityById, anyInexact, dateLabel, historyBars, showHistory, topDays, usualOn, weekdayNumber, type HistoryPeriod } from "./budgets";

const hp = (over: Partial<HistoryPeriod>): HistoryPeriod => ({ start: "2026-10-04T23:00:00.000Z", end: "2026-10-11T23:00:00.000Z", spentKobo: 0, limitKobo: 2_000_000, percentUsed: 50, status: "on_track", exact: true, ...over });

describe("history chart", () => {
  it("scales to 100% when nothing went over, and draws the limit line at the top", () => {
    const { bars, limitLine } = historyBars([hp({ percentUsed: 50 }), hp({ percentUsed: 100, status: "near" })]);
    expect(bars.map((x) => x.height)).toEqual([50, 100]);
    expect(limitLine).toBe(100);
  });
  it("makes room above the limit line when a period went over", () => {
    const { bars, limitLine } = historyBars([hp({ percentUsed: 125, status: "over" }), hp({ percentUsed: 75 })]);
    expect(bars.map((x) => x.height)).toEqual([100, 60]);
    expect(limitLine).toBe(80);
  });
  it("uses amber from 80% and never red, and leaves weeks with no limit empty", () => {
    const { bars } = historyBars([hp({ percentUsed: 40 }), hp({ percentUsed: 90, status: "near" }), hp({ limitKobo: null, percentUsed: null, status: null })]);
    expect(bars.map((x) => x.tone)).toEqual(["brand", "warning", "none"]);
    expect(bars[2]).toMatchObject({ height: 0, percent: null });
  });
  it("keeps a tiny bar visible", () => expect(historyBars([hp({ percentUsed: 1 })]).bars[0].height).toBe(4));
});

describe("when history is worth showing", () => {
  const summary = (countedPeriods: number) => ({ summary: { countedPeriods, underLimitCount: 0, averagePercentUsed: null, unspentKobo: 0 } });
  it("needs at least two periods with a limit", () => {
    expect(showHistory(undefined)).toBe(false);
    expect(showHistory(summary(1))).toBe(false);
    expect(showHistory(summary(2))).toBe(true);
  });
  it("says when an older limit is not exact", () => {
    expect(anyInexact([hp({}), hp({ exact: false })])).toBe(true);
    expect(anyInexact([hp({}), hp({ limitKobo: null, exact: false })])).toBe(false);
  });
  it("writes the day a period began, in any time zone", () => expect(dateLabel("2026-10-11T23:00:00.000Z")).toBe("12 Oct"));
});

describe("weekday pattern for the page", () => {
  const day = (weekday: number, averageKobo: number) => ({ weekday, totalKobo: averageKobo * 6, averageKobo, daysWithEntries: 3 });
  const pattern = { enough: true, days: [day(1, 0), day(3, 1_200_000), day(5, 180_000), day(6, 500_000), day(7, 0)] };
  it("finds the usual for a day, and nothing when it is quiet or there is too little history", () => {
    expect(usualOn(pattern, 5)).toBe(180_000);
    expect(usualOn(pattern, 1)).toBeNull();
    expect(usualOn(pattern, 2)).toBeNull();
    expect(usualOn({ ...pattern, enough: false }, 5)).toBeNull();
    expect(usualOn(undefined, 5)).toBeNull();
  });
  it("lists the biggest days first, up to three", () => {
    expect(topDays(pattern).map((d) => d.weekday)).toEqual([3, 6, 5]);
    expect(topDays({ ...pattern, enough: false })).toEqual([]);
  });
  it("numbers Monday as 1 and Sunday as 7", () => {
    expect(weekdayNumber(new Date(2026, 9, 12))).toBe(1);
    expect(weekdayNumber(new Date(2026, 9, 18))).toBe(7);
  });
});

describe("entry counts", () => {
  it("is found by budget id", () => expect(activityById([{ budgetId: "a", entryCount: 7, lastEntryAt: null }]).get("a")?.entryCount).toBe(7));
  it("copes with nothing loaded", () => expect(activityById(undefined).size).toBe(0));
});

import { addToAmountText, daysInPeriod, overallFor, plannedInCategories } from "./budgets";

describe("the sheet's helpers", () => {
  it("knows how many days a week and a month have", () => {
    expect(daysInPeriod("WEEK")).toBe(7);
    expect(daysInPeriod("MONTH", new Date(2026, 1, 10))).toBe(28);
    expect(daysInPeriod("MONTH", new Date(2026, 9, 10))).toBe(31);
  });

  it("adds to what is typed, in naira, however it was written", () => {
    expect(addToAmountText("", 500_000)).toBe("5000");
    expect(addToAmountText("2000", 500_000)).toBe("7000");
    expect(addToAmountText("1.5k", 100_000)).toBe("2500");
    expect(addToAmountText("₦1,500", 100_000)).toBe("2500");
    expect(addToAmountText("abc", 100_000)).toBe("1000"); // unreadable counts as nothing
  });

  const cat = (id: string, period: "WEEK" | "MONTH", amountKobo: number) => b({ id, categoryId: `c_${id}`, period, amountKobo });
  it("adds up category limits for one period, without the one being changed, plus what is being typed", () => {
    const list = [b({ id: "all", period: "WEEK", amountKobo: 5_000_000 }), cat("a", "WEEK", 1_000_000), cat("b", "WEEK", 2_000_000), cat("m", "MONTH", 9_000_000)];
    expect(plannedInCategories(list, "WEEK")).toBe(3_000_000); // the overall limit is not a category
    expect(plannedInCategories(list, "WEEK", { excludeId: "a" })).toBe(2_000_000);
    expect(plannedInCategories(list, "WEEK", { excludeId: "a", adding: 500_000 })).toBe(2_500_000);
    expect(plannedInCategories(list, "MONTH")).toBe(9_000_000);
  });

  it("finds the overall limit for a period", () => {
    const list = [b({ id: "w", period: "WEEK" }), cat("a", "WEEK", 1)];
    expect(overallFor(list, "WEEK")?.id).toBe("w");
    expect(overallFor(list, "MONTH")).toBeUndefined();
  });
});

import { usedPercent } from "./budgets";

describe("the percent people read", () => {
  it("is the real figure, even past 100", () => {
    expect(usedPercent({ percentUsed: 150 })).toBe(150);
    expect(usedPercent({ percentUsed: 62.4 })).toBe(62);
    expect(usedPercent({ percentUsed: -3 })).toBe(0);
  });
});

describe("the tip when all spending is the one over", () => {
  it("speaks about all spending, not 'every limit is fine'", () => {
    const overall = b({ id: "all", categoryId: null, percentUsed: 150, status: "over", remainingKobo: -1_000_000 });
    const transport = b({ id: "t", categoryId: "c", categoryName: "Transport", percentUsed: 0 });
    expect(tipFor([overall, transport])).toEqual({ kind: "over", budget: overall });
  });
  it("is steady only when every budget is comfortable", () => {
    expect(tipFor([b({ percentUsed: 30 }), b({ categoryId: "c", percentUsed: 10 })])).toEqual({ kind: "steady" });
  });
});
