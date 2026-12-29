import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { FROM_MY_BUSINESS_CATEGORY_ID } from "@/lib/business/business-fields";
import { PennyPlanDb, type LocalEntry } from "@/lib/offline-sync/db";
import { createEntry, editEntry, recentEntries, removeEntry, restoreEntry } from "@/lib/offline-sync/outbox";
import { syncOutbox, type SendFn, type SyncResult } from "@/lib/offline-sync/sync";
import { blankBusinessForm, checkBusinessEdit, checkBusinessForm, formFromEntry, isEditableBusinessEntry, withBusinessKind, type BusinessForm } from "./business-form";

const NOW = new Date(2026, 11, 9, 14, 30); // 9 Dec 2026, 2:30pm
const at = (month: number, day: number, hour = 10, minute = 15) => new Date(2026, month, day, hour, minute).toISOString();

let n = 0;
const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  id: `b${++n}`, type: "EXPENSE", amountKobo: 850_000, categoryId: null, accountId: null, occurredAt: at(11, 7), note: "ingredients", counterparty: null,
  source: "MANUAL", confidence: null, businessKind: "COST", businessCategory: "STOCK", clientUpdatedAt: at(11, 7), deleted: false, synced: true, ...over,
});

describe("which entries the business sheet opens", () => {
  it("opens a live business entry of any kind", () => {
    for (const businessKind of ["SALE", "COST", "CAPITAL_IN", "OWNER_DRAW"] as const) expect(isEditableBusinessEntry(entry({ businessKind }))).toBe(true);
  });

  it("never opens a personal entry, a deleted one, or nothing", () => {
    expect(isEditableBusinessEntry(entry({ businessKind: null, businessCategory: null }))).toBe(false);
    expect(isEditableBusinessEntry(entry({ deleted: true }))).toBe(false);
    expect(isEditableBusinessEntry(undefined)).toBe(false);
    expect(isEditableBusinessEntry(null)).toBe(false);
  });

  it("never opens the personal side of a withdrawal: it follows the withdrawal and is changed there", () => {
    const twin = entry({ type: "INCOME", businessKind: null, businessCategory: null, categoryId: FROM_MY_BUSINESS_CATEGORY_ID });
    expect(isEditableBusinessEntry(twin)).toBe(false);
  });
});

describe("an entry, opened as the card", () => {
  it("fills the card from the entry: kind, amount in naira, what the cost was for, the day, the note", () => {
    const form = formFromEntry(entry({ amountKobo: 855_000 }) as LocalEntry & { businessKind: "COST" }, NOW);
    expect(form).toEqual({ kind: "COST", amountText: "8550", category: "STOCK", when: "2026-12-07", note: "ingredients", accountId: null });
  });

  it("says today and yesterday the way the picker does", () => {
    const today = formFromEntry(entry({ occurredAt: at(11, 9) }) as LocalEntry & { businessKind: "COST" }, NOW);
    const yesterday = formFromEntry(entry({ occurredAt: at(11, 8) }) as LocalEntry & { businessKind: "COST" }, NOW);
    expect([today.when, yesterday.when]).toEqual(["today", "yesterday"]);
  });

  it("a sale has no category and no note is an empty box", () => {
    const form = formFromEntry(entry({ type: "INCOME", businessKind: "SALE", businessCategory: null, note: null }) as LocalEntry & { businessKind: "SALE" }, NOW);
    expect(form).toMatchObject({ kind: "SALE", category: null, note: "" });
  });
});

describe("the card, checked before an edit is saved", () => {
  const cost = entry({});
  const open = (over: Partial<BusinessForm> = {}): BusinessForm => ({ ...formFromEntry(cost as LocalEntry & { businessKind: "COST" }, NOW), ...over });

  it("sends what changed, and the kind decides the type", () => {
    const r = checkBusinessEdit(cost, open({ amountText: "9000" }), NOW);
    expect(r).toEqual({ ok: true, changes: { type: "EXPENSE", amountKobo: 900_000, note: "ingredients", businessKind: "COST", businessCategory: "STOCK" } });
  });

  it("leaves the time of day alone when the day was not changed (picking nothing must not move it to now)", () => {
    const r = checkBusinessEdit(cost, open({ amountText: "9000" }), NOW);
    expect(r.ok && "occurredAt" in r.changes).toBe(false);
  });

  it("moves it to the picked day only when the day was changed", () => {
    const r = checkBusinessEdit(cost, open({ when: "2026-12-03" }), NOW);
    expect(r.ok && r.changes.occurredAt).toBe(new Date(2026, 11, 3, 14, 30, 0).toISOString());
  });

  it("changing the tab changes the type, and a cost turned into a sale loses its category", () => {
    const r = checkBusinessEdit(cost, withBusinessKind(open(), "SALE"), NOW);
    expect(r).toEqual({ ok: true, changes: { type: "INCOME", amountKobo: 850_000, note: "ingredients", businessKind: "SALE", businessCategory: null } });
  });

  it("asks for an amount, and for what a cost was for, before anything is saved", () => {
    expect(checkBusinessEdit(cost, open({ amountText: "" }), NOW)).toEqual({ ok: false, problem: "empty" });
    expect(checkBusinessEdit(cost, open({ amountText: "0" }), NOW)).toEqual({ ok: false, problem: "zero" });
    expect(checkBusinessEdit(cost, open({ category: null }), NOW)).toEqual({ ok: false, problem: "category" });
  });
});

describe("changing and deleting a business entry with no signal", () => {
  let db: PennyPlanDb;
  let k = 0;
  beforeEach(async () => {
    db = new PennyPlanDb(`business-edit-${++k}-${Math.random()}`);
    await db.open();
  });

  const log = async (form: BusinessForm) => {
    const r = checkBusinessForm(form, NOW);
    if (!r.ok) throw new Error(r.problem);
    return createEntry(db, r.entry);
  };
  const live = async (): Promise<LocalEntry & { businessKind: NonNullable<LocalEntry["businessKind"]> }> => {
    const found = (await recentEntries(db, 50, "business"))[0];
    if (!isEditableBusinessEntry(found)) throw new Error("no entry");
    return found;
  };
  const down: SendFn = async () => {
    throw new Error("no signal");
  };

  it("a changed amount and category are kept on the phone at once, and sent with their kind once there is a signal", async () => {
    const made = await log({ ...blankBusinessForm("COST"), amountText: "8500", category: "STOCK", note: "rice" });
    await syncOutbox(db, async (entries) => ({ status: 200, results: entries.map((e) => ({ id: e.id, status: "created" })) as SyncResult[] })); // already on the server

    const form = { ...formFromEntry(await live()), amountText: "9000", category: "TRANSPORT" as const };
    const checked = checkBusinessEdit(made, form);
    if (!checked.ok) throw new Error(checked.problem);
    await editEntry(db, made.id, checked.changes);

    expect(await syncOutbox(db, down)).toEqual({ state: "offline", pending: 1 });
    expect((await live())).toMatchObject({ amountKobo: 900_000, businessKind: "COST", businessCategory: "TRANSPORT", synced: false });
    expect(await recentEntries(db, 50, "personal")).toEqual([]); // still nothing in the personal screens

    const sent: Record<string, unknown>[] = [];
    const up: SendFn = async (entries) => {
      sent.push(...(entries as unknown as Record<string, unknown>[]));
      return { status: 200, results: entries.map((e) => ({ id: e.id, status: "updated" })) as SyncResult[] };
    };
    expect(await syncOutbox(db, up)).toMatchObject({ state: "synced", sent: 1 });
    expect(sent[0]).toMatchObject({ id: made.id, type: "EXPENSE", amountKobo: 900_000, businessKind: "COST", businessCategory: "TRANSPORT", categoryId: null, debtId: null });
  });

  it("a cost changed into a sale becomes money in, with no category, and stays a business entry", async () => {
    const made = await log({ ...blankBusinessForm("COST"), amountText: "8500", category: "STOCK" });
    const checked = checkBusinessEdit(made, withBusinessKind(formFromEntry(await live()), "SALE"));
    if (!checked.ok) throw new Error(checked.problem);
    await editEntry(db, made.id, checked.changes);
    expect(await live()).toMatchObject({ type: "INCOME", businessKind: "SALE", businessCategory: null });
    expect(await recentEntries(db, 50, "personal")).toEqual([]);
  });

  it("a delete leaves every business number at once, is sent as a deletion, and Undo brings the entry back", async () => {
    const made = await log({ ...blankBusinessForm("SALE"), amountText: "15000" });
    await removeEntry(db, made.id);
    expect(await recentEntries(db, 50, "business")).toEqual([]);

    const sent: Record<string, unknown>[] = [];
    const up: SendFn = async (entries) => {
      sent.push(...(entries as unknown as Record<string, unknown>[]));
      return { status: 200, results: entries.map((e) => ({ id: e.id, status: "updated" })) as SyncResult[] };
    };
    await syncOutbox(db, up);
    expect(sent.at(-1)).toMatchObject({ id: made.id, deleted: true, businessKind: "SALE" });

    await restoreEntry(db, made.id);
    expect((await recentEntries(db, 50, "business")).map((e) => e.id)).toEqual([made.id]);
  });

  it("the personal side of a withdrawal cannot be changed or deleted from the phone", async () => {
    const twin = entry({ type: "INCOME", businessKind: null, businessCategory: null, categoryId: FROM_MY_BUSINESS_CATEGORY_ID });
    await db.entries.add(twin);
    await expect(editEntry(db, twin.id, { amountKobo: 1 })).rejects.toThrow(/withdrawal/);
    await expect(removeEntry(db, twin.id)).rejects.toThrow(/withdrawal/);
  });
});
