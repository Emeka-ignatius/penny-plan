import { describe, expect, it } from "vitest";
import { homeCopy } from "@/lib/messages/copy";
import { debtsCopy } from "@/lib/messages/debts-copy";
import type { LocalEntry } from "@/lib/offline-sync/db";
import type { DebtView } from "@/lib/offline-sync/debts";
import { answer, boundsOf, detectPeriod, understand, type CategoryRef } from "./ask";

const categories: CategoryRef[] = [
  { id: "cat_food", name: "Food", kind: "EXPENSE", parentId: null },
  { id: "cat_transport", name: "Transport", kind: "EXPENSE", parentId: null },
  { id: "cat_transport_bus", name: "Bus", kind: "EXPENSE", parentId: "cat_transport" },
  { id: "cat_transport_keke", name: "Keke", kind: "EXPENSE", parentId: "cat_transport" },
  { id: "cat_pos_bank_charges", name: "POS & bank charges", kind: "EXPENSE", parentId: null },
  { id: "cat_airtime_data", name: "Airtime & data", kind: "EXPENSE", parentId: null },
  { id: "cat_business_sales", name: "Business sales", kind: "INCOME", parentId: null },
  { id: "cat_generator", name: "Generator fuel", kind: "EXPENSE", parentId: null },
];
const copy = homeCopy("EN");
// Saturday 17 Oct 2026, 15:00 on the phone's clock
const now = new Date(2026, 9, 17, 15, 0, 0);
const at = (day: number, month = 9) => new Date(2026, month, day, 10, 0, 0).toISOString();
const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: Math.random().toString(36).slice(2), type: "EXPENSE", amountKobo: 10_000, categoryId: "cat_food", accountId: null, occurredAt: at(17),
  note: null, counterparty: null, source: "MANUAL", confidence: null, clientUpdatedAt: at(17), deleted: false, synced: true, ...over,
});
const ask = (q: string, entries: LocalEntry[] = [], extra = {}) => answer(understand(q, categories), { entries, categories, copy, now, ...extra });

describe("understanding a question", () => {
  it.each([
    ["How much on food this month?", "category-total", "cat_food"],
    ["what are my total POS charges?", "category-total", "cat_pos_bank_charges"],
    ["how much did I spend on danfo", "category-total", "cat_transport_bus"],
    ["wetin I spend on chop this week", "category-total", "cat_food"],
    ["how much on airtime", "category-total", "cat_airtime_data"],
    ["how much on generator fuel", "category-total", "cat_generator"], // the person's own category, by its name
    ["how much did business sales bring in", "category-total", "cat_business_sales"],
  ])("%j -> %s %s", (q, kind, id) => {
    const intent = understand(q, categories);
    expect(intent.kind).toBe(kind);
    if (intent.kind === "category-total") expect(intent.category.id).toBe(id);
  });

  it("rolls a parent category up over its children", () => {
    const intent = understand("how much on transport", categories);
    expect(intent.kind === "category-total" && intent.ids.sort()).toEqual(["cat_transport", "cat_transport_bus", "cat_transport_keke"]);
  });

  it.each([
    ["am I on track today?", "safe-today"],
    ["how much can I spend today", "safe-today"],
    ["how many days have I logged in a row", "streak"],
    ["what did I receive this week", "total-received"],
    ["how much did I earn last month", "total-received"],
    ["what did I spend most on", "top-category"],
    ["how much did I spend this week", "total-spent"],
    ["tell me a joke", "unknown"],
    ["", "unknown"],
    ["ok", "unknown"],
  ])("%j -> %s", (q, kind) => expect(understand(q, categories).kind).toBe(kind));

  it("reads the period, defaulting to this month", () => {
    expect(detectPeriod("how much on food today")).toBe("today");
    expect(detectPeriod("how much on food this week")).toBe("week");
    expect(detectPeriod("how much on food last week")).toBe("last_week");
    expect(detectPeriod("how much on food last month")).toBe("last_month");
    expect(detectPeriod("how much on food")).toBe("month");
  });
});

describe("period boundaries (Monday weeks, phone clock)", () => {
  it("gives today, this week, last week, this month and last month", () => {
    expect(boundsOf("today", now)).toEqual({ start: new Date(2026, 9, 17), end: new Date(2026, 9, 18) });
    expect(boundsOf("week", now)).toEqual({ start: new Date(2026, 9, 12), end: new Date(2026, 9, 19) });
    expect(boundsOf("last_week", now)).toEqual({ start: new Date(2026, 9, 5), end: new Date(2026, 9, 12) });
    expect(boundsOf("month", now)).toEqual({ start: new Date(2026, 9, 1), end: new Date(2026, 10, 1) });
    expect(boundsOf("last_month", now)).toEqual({ start: new Date(2026, 8, 1), end: new Date(2026, 9, 1) });
  });
});

describe("answering from the person's own entries", () => {
  const entries = [
    entry({ amountKobo: 200_000, categoryId: "cat_food", occurredAt: at(16) }),
    entry({ amountKobo: 50_000, categoryId: "cat_food", occurredAt: at(2) }),
    entry({ amountKobo: 30_000, categoryId: "cat_transport_bus", occurredAt: at(15) }),
    entry({ amountKobo: 20_000, categoryId: "cat_transport_keke", occurredAt: at(14) }),
    entry({ amountKobo: 30_000, categoryId: "cat_pos_bank_charges", occurredAt: at(13) }),
    entry({ amountKobo: 9_900_000, categoryId: "cat_food", occurredAt: at(10, 8) }), // September
    entry({ amountKobo: 2_800_000, type: "INCOME", categoryId: "cat_business_sales", occurredAt: at(16) }),
    entry({ amountKobo: 777, categoryId: "cat_food", occurredAt: at(16), deleted: true }),
  ];

  it("adds up a category for the period asked", () => {
    expect(ask("how much on food this month", entries).text).toBe("You spent ₦2,500 on Food this month, across 2 entries.");
    expect(ask("how much on food this week", entries).text).toBe("You spent ₦2,000 on Food this week, across 1 entry.");
    expect(ask("how much on food last month", entries).text).toContain("₦99,000");
  });

  it("includes children when a parent category is asked about", () => {
    expect(ask("how much on transport this month", entries).text).toBe("You spent ₦500 on Transport this month, across 2 entries.");
  });

  it("says plainly when there is nothing, instead of showing zero or guessing", () => {
    expect(ask("how much on airtime this month", entries).text).toBe("You haven't logged anything on Airtime & data this month.");
  });

  it("totals spending and money in, ignoring deleted entries and the other direction", () => {
    expect(ask("how much did I spend this month", entries).text).toBe("You spent ₦3,300 this month, across 5 entries.");
    expect(ask("what did I receive this month", entries).text).toBe("You received ₦28,000 this month.");
  });

  it("finds the biggest category, adding children under their parent", () => {
    expect(ask("what did I spend most on this month", entries).text).toBe("Most of your spending this month went on Food: ₦2,500 (76%).");
  });

  it("links to the matching entries in Activity", () => {
    expect(ask("how much on food this month", entries).link).toEqual({ period: "MONTH", categoryId: "cat_food" });
    expect(ask("how much on food last month", entries).link).toEqual({ period: undefined, categoryId: "cat_food" });
    expect(ask("what did I receive this week", entries).link).toEqual({ period: "WEEK", type: "INCOME" });
  });

  it("shows the API's own safe-to-spend sentence and the streak, or a calm fallback", () => {
    expect(ask("am I on track today", [], { safeMessage: "You have ₦3,200 left today." }).text).toBe("You have ₦3,200 left today.");
    expect(ask("am I on track today").text).toBe(copy.askSafeFallback);
    expect(ask("how many days in a row", [], { streakDays: 4 }).text).toBe("4 days logged in a row");
    expect(ask("how many days in a row").text).toBe(copy.askStreakFallback);
  });

  it("offers what it can answer when it does not understand", () => {
    expect(ask("tell me a joke").text).toBe(copy.askUnknown);
    expect(ask("tell me a joke").link).toBeUndefined();
  });
});

describe("debt questions", () => {
  const view = (name: string, left: number, total: number, status = "OPEN"): DebtView =>
    ({ debt: { id: name, personName: name, direction: "I_OWE" }, figures: { status, remainingKobo: left * 100, totalKobo: total * 100 } }) as unknown as DebtView;
  const owe = (q: string, debts: DebtView[]) => answer(understand(q, categories), { entries: [], categories, copy, now, debts, debtCopy: debtsCopy, question: q });

  it.each(["how much am i owing", "how much do I owe?", "who am I owing", "my debts", "do I owe anybody"])("reads %s as a debt question", (q) => {
    expect(understand(q, categories).kind).toBe("debts");
  });

  it("still reads spending questions as spending, even about debt repayment", () => {
    expect(understand("how much did I spend this month", categories).kind).toBe("total-spent");
    expect(understand("how much did I spend on debt", categories).kind).not.toBe("debts");
  });

  it("adds up what is left across the open debts and leads to the debts page", () => {
    const r = owe("how much am i owing", [view("Tunde", 30_000, 50_000), view("Ada", 5_000, 5_000), view("Old", 0, 1_000, "CLEARED")]);
    expect(r.text).toBe("You owe ₦35,000 in all, across 2 people: Tunde ₦30,000, Ada ₦5,000.");
    expect(r.page).toBe("/app/budgets/debts");
  });

  it("answers for one person when the name is in the question, and for a single debt", () => {
    const debts = [view("Tunde", 30_000, 50_000), view("Ada", 5_000, 5_000)];
    expect(owe("how much do I owe Tunde", debts).text).toBe("You owe Tunde ₦30,000 more, out of ₦50,000.");
    expect(owe("how much do I owe", [view("Ada", 5_000, 5_000)]).text).toBe("You owe Ada ₦5,000.");
  });

  it("says so when there is nothing owed, or the debts could not be read", () => {
    expect(owe("do I owe anybody", [view("Old", 0, 1_000, "CLEARED")]).text).toBe("You have no open debts.");
    expect(answer({ kind: "debts" }, { entries: [], categories, copy, now }).text).toBe(copy.askUnknown);
  });
});
