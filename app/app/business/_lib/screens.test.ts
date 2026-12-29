import { describe, expect, it } from "vitest";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { applyWords, blankBusinessForm, checkBusinessForm, wordsAmount } from "../../_lib/add/business-form";
import { homeFigures } from "./business-home";
import { keepOf100, paceTip, profitByDay, recentItems, reportChoiceRange, saleItemChips, shortDay, shortSpan, soldMost } from "./screens";

const NOW = new Date(2026, 11, 26, 14, 15); // Saturday 26 Dec 2026
const at = (month: number, day: number, hour = 10) => new Date(2026, month, day, hour).toISOString();
let n = 0;
const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: `e${++n}`, type: "INCOME", amountKobo: 100, categoryId: null, accountId: null, occurredAt: at(11, 26), note: null, counterparty: null,
  source: "MANUAL", confidence: null, businessKind: "SALE", businessCategory: null, clientUpdatedAt: at(11, 26), deleted: false, synced: true, ...over,
});

describe("the Business home's week and paid-back ring", () => {
  it("draws Monday to Sunday, marks today, days to come and quiet days, and works out the ranges", () => {
    const f = homeFigures(
      [
        entry({ amountKobo: 4_500_000 }), // today, Saturday
        entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK", amountKobo: 2_000_000, occurredAt: at(11, 26, 9) }),
        entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "TRANSPORT", amountKobo: 350_000, occurredAt: at(11, 22) }), // Tuesday: under
        entry({ amountKobo: 1_000_000, occurredAt: at(11, 3) }), // earlier this month
      ],
      null,
      NOW,
    );
    expect(f.week.map((d) => d.day)).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
    expect(f.week[5]).toMatchObject({ today: true, netProfitKobo: 2_500_000, quiet: false });
    expect(f.week[1]).toMatchObject({ netProfitKobo: -350_000 });
    expect(f.week[0]).toMatchObject({ quiet: true, future: false });
    expect(f.week[6]).toMatchObject({ future: true });
    expect(f.ranges.today.netProfitKobo).toBe(2_500_000);
    expect(f.ranges.week.netProfitKobo).toBe(2_150_000);
    expect(f.ranges.month.netProfitKobo).toBe(3_150_000);
    expect(f.todayEntries).toHaveLength(2);
    expect(f.paidBackPercent).toBeNull(); // nothing put in
  });

  it("says how much of the money put in has come back, capped at 100 and never below 0", () => {
    const put = entry({ businessKind: "CAPITAL_IN", amountKobo: 25_000_000, occurredAt: at(11, 1) });
    expect(homeFigures([put, entry({ amountKobo: 6_520_000 })], null, NOW).paidBackPercent).toBe(26);
    expect(homeFigures([put, entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "RENT", amountKobo: 900_000 })], null, NOW).paidBackPercent).toBe(0);
    expect(homeFigures([put, entry({ amountKobo: 90_000_000 })], null, NOW).paidBackPercent).toBe(100);
  });
});

describe("Penny's tip", () => {
  it("says when everything put in is back at this pace, as early, mid or late in a month", () => {
    expect(paceTip({ capitalInKobo: 25_000_000, earnedBackKobo: 6_520_000 }, "2026-12-01", NOW)).toEqual({ kind: "by", part: "early", month: 2, year: 2027 });
    expect(paceTip({ capitalInKobo: 100, earnedBackKobo: 100 }, "2026-12-01", NOW)).toEqual({ kind: "all-back" });
  });
  it("says nothing it can't say honestly", () => {
    expect(paceTip({ capitalInKobo: 0, earnedBackKobo: 0 }, "2026-12-01", NOW)).toBeNull();
    expect(paceTip({ capitalInKobo: 100, earnedBackKobo: 0 }, "2026-12-01", NOW)).toBeNull();
    expect(paceTip({ capitalInKobo: 100, earnedBackKobo: 10 }, "2026-12-24", NOW)).toBeNull(); // under a week
    expect(paceTip({ capitalInKobo: 100_000_000, earnedBackKobo: 100 }, "2026-12-01", NOW)).toBeNull(); // years away
  });
});

describe("What was sold", () => {
  const sales = [entry({ note: "Jollof rice" }), entry({ note: "jollof  rice " }), entry({ note: "Puff-puff" }), entry({ businessKind: "COST", note: "Gas" }), entry({ note: "Shawarma", deleted: true })];
  it("lists the person's recent items once each, newest first", () => {
    expect(recentItems(sales)).toEqual(["Jollof rice", "Puff-puff"]);
  });
  it("puts recent items first, then the suggestions for what the business sells, with nothing twice", () => {
    const chips = saleItemChips({ current: "", recent: recentItems(sales), sells: "FOOD" });
    expect(chips.slice(0, 3)).toEqual(["Jollof rice", "Puff-puff", "Fried rice"]);
    expect(chips.filter((c) => c.toLowerCase() === "jollof rice")).toHaveLength(1);
    expect(chips.filter((c) => c.toLowerCase() === "puff-puff")).toHaveLength(1);
  });
  it("keeps a new item typed on the card at the front, and offers no suggestions for Other or an unanswered business", () => {
    expect(saleItemChips({ current: "Zobo", recent: ["Jollof rice"], sells: "OTHER" })).toEqual(["Zobo", "Jollof rice"]);
    expect(saleItemChips({ current: "", recent: [], sells: null })).toEqual([]);
  });
});

describe("the words box", () => {
  it("fills the amount from the biggest number, keeps the tab, and keeps the rest as what was sold", () => {
    const read = applyWords(blankBusinessForm("SALE"), "sold 5 jollof packs 12500");
    expect(read.filledAmount).toBe(true);
    expect(read.form).toMatchObject({ kind: "SALE", amountText: "12500", note: "5 jollof packs" });
    expect(checkBusinessForm(read.form).ok).toBe(true);
  });
  it("moves a cost typed on the Sale tab to Cost, and leaves Took out alone", () => {
    expect(applyWords(blankBusinessForm("SALE"), "transport 4000").form).toMatchObject({ kind: "COST", category: "TRANSPORT" });
    expect(applyWords(blankBusinessForm("OWNER_DRAW"), "rent 15k").form.kind).toBe("OWNER_DRAW");
  });
  it("undoes what it filled when the words go", () => {
    const base = blankBusinessForm("SALE");
    expect(applyWords(base, "").form).toBe(base);
    expect(wordsAmount("no amount here")).toBeNull();
  });
});

describe("the report", () => {
  it("works out the days of each choice, and All time from the start day", () => {
    expect(reportChoiceRange("week", "2026-01-01", NOW).range).toEqual({ first: "2026-12-21", last: "2026-12-26" });
    expect(reportChoiceRange("month", "2026-01-01", NOW).body).toEqual({ period: "THIS_MONTH" });
    expect(reportChoiceRange("all", "2026-11-06", NOW)).toEqual({ range: { first: "2026-11-06", last: "2026-12-26" }, body: { period: "CUSTOM", from: "2026-11-06", to: "2026-12-26" } });
    expect(reportChoiceRange("all", "2024-01-01", NOW).body).toBeNull(); // longer than a statement covers
  });
  it("writes days short", () => {
    expect(shortSpan({ first: "2026-12-22", last: "2026-12-26" }, NOW)).toBe("22–26 Dec");
    expect(shortSpan({ first: "2026-12-01", last: "2026-12-26" }, NOW)).toBe("1–26 Dec 2026");
    expect(shortSpan({ first: "2026-11-06", last: "2026-12-26" }, NOW)).toBe("6 Nov – 26 Dec 2026");
    expect(shortDay("2026-12-24")).toBe("Thu 24 Dec");
    expect(shortDay("2026-12-26")).toBe("Sat 26 Dec");
  });
  it("finds what sold most from the words of the sales", () => {
    const items = soldMost([entry({ note: "Jollof packs", amountKobo: 300 }), entry({ note: "jollof packs", amountKobo: 300 }), entry({ note: "Drinks", amountKobo: 400 })], { first: "2026-12-01", last: "2026-12-26" });
    expect(items).toEqual([
      { name: "Jollof packs", salesKobo: 600, percent: 60 },
      { name: "Drinks", salesKobo: 400, percent: 40 },
    ]);
  });
  it("keeps of every ₦100 only with a profit", () => {
    expect(keepOf100({ marginPercent: 35 })).toBe(35);
    expect(keepOf100({ marginPercent: -4 })).toBeNull();
    expect(keepOf100({ marginPercent: null })).toBeNull();
  });
});

describe("activity day headings", () => {
  it("count sales less costs for the whole day, whatever the filter", () => {
    const p = profitByDay([entry({ amountKobo: 1000 }), entry({ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK", amountKobo: 300 }), entry({ businessKind: "CAPITAL_IN", amountKobo: 9999 })]);
    expect(p.get("2026-12-26")).toBe(700);
  });
});
