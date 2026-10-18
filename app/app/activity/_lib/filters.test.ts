import { describe, expect, it } from "vitest";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { NO_FILTERS, applyFilters, categoriesUsed, filtersFromParams, groupByDay, isFiltering, matchesQuery, periodStart, summarise } from "./filters";

// Saturday 17 Oct 2026, 15:00 on the phone's clock.
const now = new Date(2026, 9, 17, 15, 0, 0);
const at = (day: number, hour = 10, month = 9) => new Date(2026, month, day, hour, 0, 0).toISOString();

const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: Math.random().toString(36).slice(2), type: "EXPENSE", amountKobo: 10_000, categoryId: "cat_food", accountId: null,
  occurredAt: at(17), note: null, counterparty: null, source: "MANUAL", confidence: null, clientUpdatedAt: at(17), deleted: false, synced: true, ...over,
});
const names = (id: string | null) => ({ cat_food: "Food", cat_transport_bus: "Bus", cat_business_sales: "Business sales" })[id as "cat_food"] ?? null;

describe("period start", () => {
  it("is today at midnight, the Monday of this week, and the 1st of the month", () => {
    expect(periodStart("TODAY", now)).toEqual(new Date(2026, 9, 17));
    expect(periodStart("WEEK", now)).toEqual(new Date(2026, 9, 12)); // Monday
    expect(periodStart("MONTH", now)).toEqual(new Date(2026, 9, 1));
    expect(periodStart("ALL", now)).toBeNull();
  });
  it("treats Sunday as the end of the week, not the start", () => {
    expect(periodStart("WEEK", new Date(2026, 9, 18, 9))).toEqual(new Date(2026, 9, 12));
  });
  it("on a Monday the week starts that day", () => {
    expect(periodStart("WEEK", new Date(2026, 9, 12, 9))).toEqual(new Date(2026, 9, 12));
  });
});

describe("applyFilters", () => {
  const list = [
    entry({ id: "today", occurredAt: at(17, 9), note: "rice", amountKobo: 450_000 }),
    entry({ id: "monday", occurredAt: at(12, 8), categoryId: "cat_transport_bus", note: "danfo" }),
    entry({ id: "lastweek", occurredAt: at(8), note: "beans" }),
    entry({ id: "lastmonth", occurredAt: at(20, 10, 8), note: "old" }),
    entry({ id: "income", type: "INCOME", categoryId: "cat_business_sales", occurredAt: at(16), amountKobo: 1_400_000, counterparty: "Ada Obi" }),
    entry({ id: "gone", deleted: true, occurredAt: at(17) }),
  ];
  const ids = (f: Partial<typeof NO_FILTERS>) => applyFilters(list, { ...NO_FILTERS, ...f }, names, now).map((e) => e.id).sort();

  it("never shows deleted entries", () => expect(ids({})).not.toContain("gone"));
  it("limits by period", () => {
    expect(ids({ period: "TODAY" })).toEqual(["today"]);
    expect(ids({ period: "WEEK" })).toEqual(["income", "monday", "today"]);
    expect(ids({ period: "MONTH" })).toEqual(["income", "lastweek", "monday", "today"]);
  });
  it("limits by type and category", () => {
    expect(ids({ type: "INCOME" })).toEqual(["income"]);
    expect(ids({ categoryId: "cat_transport_bus" })).toEqual(["monday"]);
  });
  it("combines filters", () => expect(ids({ period: "WEEK", type: "EXPENSE" })).toEqual(["monday", "today"]));
  it("searches notes, people, category names and amounts", () => {
    expect(ids({ query: "RICE" })).toEqual(["today"]);
    expect(ids({ query: "ada" })).toEqual(["income"]);
    expect(ids({ query: "danfo" })).toEqual(["monday"]);
    expect(ids({ query: "bus" })).toEqual(["income", "monday"]); // a search finds part of a word: "Bus" and "Business sales"
    expect(ids({ query: "4500" })).toEqual(["today"]);
    expect(ids({ query: "₦14,000" })).toEqual(["income"]);
  });
  it("needs every word to match", () => {
    expect(ids({ query: "rice food" })).toEqual(["today"]);
    expect(ids({ query: "rice bus" })).toEqual([]);
  });
});

describe("matchesQuery", () => {
  it("matches everything when nothing is typed", () => expect(matchesQuery(entry({}), "   ", null)).toBe(true));
  it("finds kobo amounts", () => expect(matchesQuery(entry({ amountKobo: 125_050 }), "1250.50", null)).toBe(true));
});

describe("summaries and groups", () => {
  const list = [
    entry({ occurredAt: at(17, 9), amountKobo: 200_000 }),
    entry({ occurredAt: at(17, 12), amountKobo: 100_000 }),
    entry({ type: "INCOME", occurredAt: at(17, 8), amountKobo: 1_400_000 }),
    entry({ occurredAt: at(16), amountKobo: 50_000 }),
    entry({ occurredAt: at(12), amountKobo: 70_000 }),
  ];
  it("adds spending and money in separately", () => expect(summarise(list)).toEqual({ spentKobo: 420_000, receivedKobo: 1_400_000, count: 5 }));
  it("groups by day with labels and per-day totals", () => {
    const groups = groupByDay(list, now);
    expect(groups.map((g) => [g.label, g.count, g.spentKobo, g.receivedKobo])).toEqual([["Today", 3, 300_000, 1_400_000], ["Yesterday", 1, 50_000, 0], ["Mon, 12 Oct", 1, 70_000, 0]]);
  });
});

describe("categories used", () => {
  it("lists the categories in use, most used first, and ignores deleted and uncategorised", () => {
    const list = [entry({ categoryId: "cat_food" }), entry({ categoryId: "cat_food" }), entry({ categoryId: "cat_transport_bus" }), entry({ categoryId: null }), entry({ categoryId: "cat_rent", deleted: true })];
    expect(categoriesUsed(list)).toEqual([{ id: "cat_food", count: 2 }, { id: "cat_transport_bus", count: 1 }]);
  });
});

describe("isFiltering", () => {
  it("is false for the defaults and true for any change", () => {
    expect(isFiltering(NO_FILTERS)).toBe(false);
    expect(isFiltering({ ...NO_FILTERS, query: " x " })).toBe(true);
    expect(isFiltering({ ...NO_FILTERS, period: "WEEK" })).toBe(true);
  });
});

describe("filters from the address", () => {
  const from = (q: string) => filtersFromParams(new URLSearchParams(q));
  it("reads period, category and type", () => {
    expect(from("period=WEEK&category=cat_food&type=EXPENSE")).toEqual({ period: "WEEK", type: "EXPENSE", categoryId: "cat_food", query: "" });
  });
  it("falls back to no filter for anything it does not recognise", () => {
    expect(from("")).toEqual(NO_FILTERS);
    expect(from("period=YEAR&type=x&category=<script>")).toEqual(NO_FILTERS);
    expect(from("category=" + "a".repeat(80)).categoryId).toBeNull();
  });
});
