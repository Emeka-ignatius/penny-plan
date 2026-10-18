import { describe, expect, it } from "vitest";
import { homeCopy } from "@/lib/messages/copy";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { activityHref, buildHabits, type HabitInput } from "./habits";

const copy = homeCopy("EN");
const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: Math.random().toString(36).slice(2), type: "EXPENSE", amountKobo: 10_000, categoryId: "cat_food", accountId: null, occurredAt: "2026-10-14T10:00:00.000Z",
  note: null, counterparty: null, source: "MANUAL", confidence: null, clientUpdatedAt: "2026-10-14T10:00:00.000Z", deleted: false, synced: true, ...over,
});
const base: HabitInput = { copy, period: "week", entriesInPeriod: [], nameOf: (id) => (id === "cat_food" ? "Food" : null), chargesTotalKobo: 0, chargesCount: 0, logging: null, pace: null };

describe("habits worth a look", () => {
  it("says nothing when nothing stands out", () => expect(buildHabits(base)).toEqual([]));

  it("points out POS and bank charges, with a plain fact and no promised saving", () => {
    const [item] = buildHabits({ ...base, chargesTotalKobo: 30_000, chargesCount: 3 });
    expect(item.text).toBe("You paid ₦300 in POS and bank charges across 3 entries this week. Fewer, larger withdrawals usually mean fewer charges.");
    expect(item.text).not.toMatch(/sav(e|es|ing)|\bper month\b|~/i);
    expect(item.href).toBe("/app/activity?period=WEEK&category=cat_pos_bank_charges");
  });

  it("points out a spend repeated three or more times, with the running total", () => {
    const five = Array.from({ length: 5 }, () => entry({ amountKobo: 10_000 }));
    const [item] = buildHabits({ ...base, entriesInPeriod: five });
    expect(item.text).toBe("You logged Food ₦100 5 times this week: ₦500 in total. Small spends add up.");
    expect(item.href).toBe("/app/activity?period=WEEK&category=cat_food");
  });

  it("ignores a spend repeated only twice, and money received", () => {
    expect(buildHabits({ ...base, entriesInPeriod: [entry({}), entry({})] })).toEqual([]);
    expect(buildHabits({ ...base, entriesInPeriod: [1, 2, 3, 4].map(() => entry({ type: "INCOME" })) })).toEqual([]);
  });

  it("notes being ahead of pace kindly, and only then", () => {
    expect(buildHabits({ ...base, pace: { state: "ahead", leftKobo: 90_000, daysLeft: 3 } })[0]).toMatchObject({ text: "You're a bit ahead of pace on your limit. ₦900 is left for 3 days.", href: "/app/budgets" });
    expect(buildHabits({ ...base, pace: { state: "on_track", leftKobo: 90_000, daysLeft: 3 } })).toEqual([]);
    expect(buildHabits({ ...base, pace: { state: "ahead", leftKobo: -5_000, daysLeft: 1 } })[0].text).toBe("You're a bit ahead of pace on your limit. ₦0 is left for 1 day.");
  });

  it("encourages logging only while the weekly goal is not yet met", () => {
    expect(buildHabits({ ...base, logging: { logged: 4, target: 7 } })[0].text).toContain("4 of 7 days");
    expect(buildHabits({ ...base, logging: { logged: 7, target: 7 } })).toEqual([]);
  });

  it("shows at most three, in order of usefulness", () => {
    const items = buildHabits({
      ...base, chargesTotalKobo: 30_000, chargesCount: 3, entriesInPeriod: Array.from({ length: 4 }, () => entry({})),
      pace: { state: "ahead", leftKobo: 1, daysLeft: 2 }, logging: { logged: 1, target: 7 },
    });
    expect(items.map((i) => i.id)).toEqual(["charges", "repeated", "pace"]);
  });
});

describe("links into Activity", () => {
  it("uses the period when Activity has one, and only the category otherwise", () => {
    expect(activityHref("month", "cat_food")).toBe("/app/activity?period=MONTH&category=cat_food");
    expect(activityHref("last_week", "cat_food")).toBe("/app/activity?category=cat_food");
    expect(activityHref("last_month")).toBe("/app/activity");
  });
});
