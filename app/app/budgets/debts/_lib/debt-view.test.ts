import { describe, expect, it } from "vitest";
import { computeDebt } from "@/lib/debts/debt-math";
import type { DebtView } from "@/lib/offline-sync/debts";
import { debtsCopy } from "@/lib/messages/debts-copy";
import { clearedDay, daysUntil, dueLabel, everythingCleared, findOpenSameName, groupDebts, needingMoment, pageSummary, paidPercent } from "./debt-view";

const NOW = new Date(2026, 10, 5, 14, 30); // 5 Nov 2026, afternoon, local time

let n = 0;
function view(over: { name?: string; initial?: number; paid?: { amountKobo: number; at: string }[]; due?: string | null; forgiven?: boolean; celebrated?: boolean; more?: number[] } = {}): DebtView {
  const initialKobo = over.initial ?? 5_000_000;
  const repayments = (over.paid ?? []).map((p) => ({ amountKobo: p.amountKobo, occurredAt: new Date(p.at) }));
  return {
    debt: { id: `d${++n}`, direction: "I_OWE", personName: over.name ?? "Tunde", initialKobo, dueOn: over.due ?? null, note: null, forgivenAt: over.forgiven ? "2026-11-04T00:00:00.000Z" : null, celebratedAt: over.celebrated ? "2026-11-04T00:00:00.000Z" : null, clientUpdatedAt: "2026-11-01T00:00:00.000Z", deleted: false, synced: true },
    increases: [],
    figures: computeDebt({ initialKobo, forgivenAt: over.forgiven ? new Date("2026-11-04T00:00:00.000Z") : null }, over.more ?? [], repayments),
  };
}

describe("when a debt is due, said kindly", () => {
  const label = (due: string | null) => dueLabel(due, debtsCopy, NOW);
  it("counts days on the calendar, not by clock hours", () => {
    expect(daysUntil("2026-11-05", NOW)).toBe(0);
    expect(daysUntil("2026-11-06", new Date(2026, 10, 5, 23, 59))).toBe(1);
    expect(daysUntil("2026-11-04", new Date(2026, 10, 5, 0, 1))).toBe(-1);
  });
  it("says today, tomorrow, and in a few days", () => {
    expect(label("2026-11-05")).toBe("Due today");
    expect(label("2026-11-06")).toBe("Due tomorrow");
    expect(label("2026-11-10")).toBe("Due in 5 days");
  });
  it("says the date for far-off days, and 'was due' (never 'overdue') once it has passed", () => {
    expect(label("2026-12-25")).toBe("Due 25 Dec");
    expect(label("2026-11-03")).toBe("Was due 3 Nov");
    expect(label("2026-11-03")).not.toMatch(/overdue|late/i);
  });
  it("says nothing when no date was set", () => {
    expect(label(null)).toBeNull();
  });
});

describe("how far through a debt someone is", () => {
  it("rounds down so 100% only ever means done", () => {
    expect(paidPercent(0, 100)).toBe(0);
    expect(paidPercent(99, 100)).toBe(99);
    expect(paidPercent(999, 1000)).toBe(99);
    expect(paidPercent(100, 100)).toBe(100);
    expect(paidPercent(150, 100)).toBe(100);
    expect(paidPercent(5, 0)).toBe(0);
  });
});

describe("grouping and ordering the list", () => {
  it("puts open debts first by due date then smallest left, cleared newest first, forgiven by name", () => {
    const soon = view({ name: "Soon", due: "2026-11-08", initial: 900 });
    const later = view({ name: "Later", due: "2026-12-01", initial: 100 });
    const none = view({ name: "None", initial: 50 });
    const clearedOld = view({ name: "OldClear", initial: 100, paid: [{ amountKobo: 100, at: "2026-10-01T09:00:00Z" }] });
    const clearedNew = view({ name: "NewClear", initial: 100, paid: [{ amountKobo: 100, at: "2026-11-03T09:00:00Z" }] });
    const forgivenB = view({ name: "Bola", forgiven: true });
    const forgivenA = view({ name: "Ayo", forgiven: true });
    const g = groupDebts([none, later, clearedOld, forgivenB, soon, clearedNew, forgivenA]);
    expect(g.open.map((v) => v.debt.personName)).toEqual(["Soon", "Later", "None"]);
    expect(g.cleared.map((v) => v.debt.personName)).toEqual(["NewClear", "OldClear"]);
    expect(g.forgiven.map((v) => v.debt.personName)).toEqual(["Ayo", "Bola"]);
  });
});

describe("the summary card", () => {
  it("covers the open debts, and counts what cleared in the last seven days", () => {
    const a = view({ name: "A1", initial: 5_000_000, paid: [{ amountKobo: 2_000_000, at: "2026-11-03T09:00:00Z" }] });
    const b = view({ name: "B1", initial: 3_000_000, paid: [{ amountKobo: 1_000_000, at: "2026-11-02T09:00:00Z" }] });
    const recent = view({ name: "Recent", initial: 1_000_000, paid: [{ amountKobo: 1_000_000, at: "2026-11-03T09:00:00Z" }] });
    const old = view({ name: "Old", initial: 1_000_000, paid: [{ amountKobo: 1_000_000, at: "2026-10-01T09:00:00Z" }] });
    expect(pageSummary([a, b, recent, old], NOW)).toEqual({ owedKobo: 8_000_000, paidKobo: 3_000_000, remainingKobo: 5_000_000, openCount: 2, clearedThisWeek: 1 });
  });
  it("is all zero with no debts", () => {
    expect(pageSummary([], NOW)).toEqual({ owedKobo: 0, paidKobo: 0, remainingKobo: 0, openCount: 0, clearedThisWeek: 0 });
  });
});

describe("the same name twice", () => {
  it("finds an open debt with the same name, ignoring case and spacing, and never a cleared one", () => {
    const open = view({ name: "Mama  Nkechi" });
    const done = view({ name: "Tunde", initial: 100, paid: [{ amountKobo: 100, at: "2026-11-01T00:00:00Z" }] });
    expect(findOpenSameName([open, done], " mama nkechi ")?.debt.id).toBe(open.debt.id);
    expect(findOpenSameName([open, done], "Tunde")).toBeNull();
    expect(findOpenSameName([open], "   ")).toBeNull();
  });
});

describe("the moments", () => {
  it("a cleared debt needs its moment until it has been shown once", () => {
    const fresh = view({ initial: 100, paid: [{ amountKobo: 100, at: "2026-11-03T00:00:00Z" }] });
    const shown = view({ initial: 100, paid: [{ amountKobo: 100, at: "2026-11-03T00:00:00Z" }], celebrated: true });
    const forgiven = view({ forgiven: true });
    expect(needingMoment([fresh, shown, forgiven]).map((v) => v.debt.id)).toEqual([fresh.debt.id]);
  });
  it("everything is cleared only when something was cleared and nothing is left open; forgiven alone does not count", () => {
    const cleared = view({ initial: 100, paid: [{ amountKobo: 100, at: "2026-11-03T00:00:00Z" }] });
    expect(everythingCleared([cleared])).toBe(true);
    expect(everythingCleared([cleared, view()])).toBe(false);
    expect(everythingCleared([view({ forgiven: true })])).toBe(false);
    expect(everythingCleared([])).toBe(false);
  });
  it("says the day it was cleared", () => {
    expect(clearedDay(view({ initial: 100, paid: [{ amountKobo: 100, at: "2026-11-03T12:00:00Z" }] }))).toBe("3 Nov");
    expect(clearedDay(view())).toBeNull();
  });
});
