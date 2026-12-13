import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { PennyPlanDb } from "@/lib/offline-sync/db";
import { createEntry, recentEntries } from "@/lib/offline-sync/outbox";
import { syncOutbox, type SendFn, type SyncResult } from "@/lib/offline-sync/sync";
import { blankBusinessForm, checkBusinessForm, fillFromWords, isBusinessFormFilled, singleAmount, withBusinessKind, type BusinessForm } from "./business-form";

const NOW = new Date(2026, 11, 9, 14, 30);

describe("the amount in some words", () => {
  it("finds the one amount, the way the person wrote it", () => {
    expect(singleAmount("sold 15000")).toBe("15000");
    expect(singleAmount("sold 20,000 naira")).toBe("20,000");
    expect(singleAmount("invested 200k")).toBe("200k");
    expect(singleAmount("rice 1.5k, thanks")).toBe("1.5k");
    expect(singleAmount("N8500 for ingredients")).toBe("8500");
  });

  it("declines when there is none or more than one: which number is the money?", () => {
    expect(singleAmount("sold some rice")).toBeNull();
    expect(singleAmount("sold 3 plates of rice 4500")).toBeNull();
    expect(singleAmount("12/12 sold 5000")).toBeNull();
  });
});

describe("typed words fill the card", () => {
  it("a sale: the tab and the amount, no category", () => {
    const { form, found } = fillFromWords(blankBusinessForm("COST"), "b sold 15000");
    expect(form).toMatchObject({ kind: "SALE", amountText: "15000", category: null, note: "sold 15000" });
    expect(found).toEqual({ kind: true, amount: true, category: false });
  });

  it("a cost: the tab, the amount and what it was for", () => {
    const { form, found } = fillFromWords(blankBusinessForm(), "biz ingredients 8500");
    expect(form).toMatchObject({ kind: "COST", category: "STOCK", amountText: "8500" });
    expect(found).toEqual({ kind: true, amount: true, category: true });
  });

  it("money put in and money taken out", () => {
    expect(fillFromWords(blankBusinessForm(), "put 50k into the business").form).toMatchObject({ kind: "CAPITAL_IN", amountText: "50k", category: null });
    expect(fillFromWords(blankBusinessForm(), "took 10k from business").form).toMatchObject({ kind: "OWNER_DRAW", amountText: "10k", category: null });
  });

  it("a bare amount keeps the tab the person is on, and fills only the amount", () => {
    const sale = fillFromWords(blankBusinessForm("SALE"), "5000");
    expect(sale.form).toMatchObject({ kind: "SALE", amountText: "5000" });
    expect(sale.found).toEqual({ kind: false, amount: true, category: false });
    const cost = fillFromWords({ ...blankBusinessForm("COST"), category: "RENT" }, "b 5000");
    expect(cost.form).toMatchObject({ kind: "COST", category: "RENT", amountText: "5000" }); // the tile already chosen stays
  });

  it("a cost no rule names leaves the tiles to the person, and never guesses", () => {
    const { form, found } = fillFromWords(blankBusinessForm(), "b 5000");
    expect(form).toMatchObject({ kind: "SALE", category: null }); // no signal: stays on its tab
    expect(found.category).toBe(false);
    const named = fillFromWords(blankBusinessForm("COST"), "bought something 5000");
    expect(named.form.category).toBeNull();
  });

  it("keeps a note the person already wrote", () => {
    expect(fillFromWords({ ...blankBusinessForm(), note: "Ada's order" }, "sold 15000").form.note).toBe("Ada's order");
  });

  it("two numbers: the kind is read, the amount is left to the person", () => {
    const { form, found } = fillFromWords(blankBusinessForm("COST"), "sold 3 plates of rice 4500");
    expect(form).toMatchObject({ kind: "SALE", amountText: "" });
    expect(found).toEqual({ kind: true, amount: false, category: false });
  });
});

describe("the tabs", () => {
  it("moving off Cost drops the category; moving to Cost starts with none to choose", () => {
    const cost: BusinessForm = { ...blankBusinessForm("COST"), category: "STOCK", amountText: "800" };
    expect(withBusinessKind(cost, "SALE")).toMatchObject({ kind: "SALE", category: null, amountText: "800" }); // what was typed stays
    expect(withBusinessKind(withBusinessKind(cost, "SALE"), "COST").category).toBeNull();
  });

  it("has something to start again from only once the person has typed something", () => {
    expect(isBusinessFormFilled(blankBusinessForm())).toBe(false);
    expect(isBusinessFormFilled({ ...blankBusinessForm(), note: "x" })).toBe(true);
  });
});

describe("the card, checked before it goes to the outbox", () => {
  it("each tab makes the entry the server expects: the kind decides the type", () => {
    const entry = (kind: BusinessForm["kind"], category: BusinessForm["category"] = null) => {
      const r = checkBusinessForm({ ...blankBusinessForm(kind), amountText: "1,500", category }, NOW);
      if (!r.ok) throw new Error(r.problem);
      return r.entry;
    };
    expect(entry("SALE")).toMatchObject({ type: "INCOME", amountKobo: 150_000, businessKind: "SALE", businessCategory: null });
    expect(entry("COST", "STOCK")).toMatchObject({ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK" });
    expect(entry("CAPITAL_IN")).toMatchObject({ type: "INCOME", businessKind: "CAPITAL_IN", businessCategory: null });
    expect(entry("OWNER_DRAW")).toMatchObject({ type: "EXPENSE", businessKind: "OWNER_DRAW", businessCategory: null });
  });

  it("asks for an amount, and for what a cost was for, and says which", () => {
    expect(checkBusinessForm(blankBusinessForm(), NOW)).toEqual({ ok: false, problem: "empty" });
    expect(checkBusinessForm({ ...blankBusinessForm(), amountText: "lots" }, NOW)).toEqual({ ok: false, problem: "unreadable" });
    expect(checkBusinessForm({ ...blankBusinessForm(), amountText: "0" }, NOW)).toEqual({ ok: false, problem: "zero" });
    expect(checkBusinessForm({ ...blankBusinessForm("COST"), amountText: "500" }, NOW)).toEqual({ ok: false, problem: "category" });
  });

  it("a day picked earlier is kept; today is now", () => {
    const r = checkBusinessForm({ ...blankBusinessForm(), amountText: "500", when: "yesterday" }, NOW);
    expect(r.ok && new Date(r.entry.occurredAt!).getDate()).toBe(8);
  });
});

// Spec test 14: logging works offline in the business screens and syncs with the right kind and category.
describe("logging from the sheet with no signal (spec test 14)", () => {
  let db: PennyPlanDb;
  let n = 0;
  beforeEach(async () => {
    db = new PennyPlanDb(`business-add-${++n}-${Math.random()}`);
    await db.open();
  });

  const log = async (form: BusinessForm) => {
    const r = checkBusinessForm(form, NOW);
    if (!r.ok) throw new Error(r.problem);
    return createEntry(db, r.entry);
  };

  it("keeps all four kinds on the phone with no signal, and sends each with its kind and category once there is one", async () => {
    const sale = await log(fillFromWords(blankBusinessForm(), "b sold 15000").form);
    const cost = await log(fillFromWords(blankBusinessForm(), "biz ingredients 8500").form);
    const capital = await log({ ...blankBusinessForm("CAPITAL_IN"), amountText: "50k" });
    const draw = await log(fillFromWords(blankBusinessForm(), "took 10k from business").form);

    const down: SendFn = async () => {
      throw new Error("no signal");
    };
    expect(await syncOutbox(db, down)).toEqual({ state: "offline", pending: 4 });
    // all four are on the phone, none lost, and the diary of business entries shows them
    expect((await recentEntries(db, 50, "business")).map((e) => e.id).sort()).toEqual([sale.id, cost.id, capital.id, draw.id].sort());
    expect(await recentEntries(db, 50, "personal")).toEqual([]); // and they stay out of every personal screen

    const payloads: Record<string, unknown>[] = [];
    const up: SendFn = async (entries) => {
      payloads.push(...(entries as unknown as Record<string, unknown>[]));
      return { status: 200, results: entries.map((e) => ({ id: e.id, status: "created" })) as SyncResult[] };
    };
    expect(await syncOutbox(db, up)).toMatchObject({ state: "synced", sent: 4 });
    const byId = Object.fromEntries(payloads.map((p) => [p.id as string, p]));
    expect(byId[sale.id]).toMatchObject({ type: "INCOME", amountKobo: 1_500_000, businessKind: "SALE", businessCategory: null, categoryId: null, debtId: null });
    expect(byId[cost.id]).toMatchObject({ type: "EXPENSE", amountKobo: 850_000, businessKind: "COST", businessCategory: "STOCK", categoryId: null });
    expect(byId[capital.id]).toMatchObject({ type: "INCOME", amountKobo: 5_000_000, businessKind: "CAPITAL_IN", businessCategory: null });
    expect(byId[draw.id]).toMatchObject({ type: "EXPENSE", amountKobo: 1_000_000, businessKind: "OWNER_DRAW", businessCategory: null });
    expect(await db.outbox.count()).toBe(0);
  });
});
