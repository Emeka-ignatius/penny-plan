import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FROM_MY_BUSINESS_CATEGORY_ID, pairedEntryId } from "@/lib/business/business-fields";
import { PennyPlanDb, type ServerEntry } from "./db";
import { createEntry, editEntry, EntryInputError, recentEntries, removeEntry } from "./outbox";
import { pullChanges, type FetchChanges } from "./pull";
import { syncOutbox, type SendFn, type SyncResult } from "./sync";

let db: PennyPlanDb;
let n = 0;
beforeEach(async () => {
  db = new PennyPlanDb(`business-${++n}-${Math.random()}`);
  await db.open();
});

const sent = () => {
  const payloads: Record<string, unknown>[] = [];
  const send: SendFn = async (entries) => {
    payloads.push(...(entries as unknown as Record<string, unknown>[]));
    return { status: 200, results: entries.map((e) => ({ id: e.id, status: "created" })) as SyncResult[] };
  };
  return { payloads, send };
};

const fromServer = (over: Partial<ServerEntry> & { id: string }): ServerEntry => {
  const at = new Date(Date.now() + 60_000).toISOString();
  return { type: "INCOME", amountKobo: 500_000, categoryId: null, accountId: null, occurredAt: at, note: null, counterparty: null, debtId: null, businessKind: null, businessCategory: null, source: "WHATSAPP", confidence: null, clientUpdatedAt: at, updatedAt: at, deletedAt: null, ...over } as unknown as ServerEntry;
};
const once = (...items: ServerEntry[]) => vi.fn<FetchChanges>(async () => ({ items, nextCursor: null }));

describe("a business entry logged on the phone", () => {
  it("is saved with its kind and category, no personal category and no debt, and the kind decides the type", async () => {
    const cost = await createEntry(db, { type: "EXPENSE", amountKobo: 300_000, businessKind: "COST", businessCategory: "STOCK", categoryId: "cat_food", debtId: "debt-1" });
    expect(cost).toMatchObject({ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK", categoryId: null, debtId: null });
    const sale = await createEntry(db, { type: "INCOME", amountKobo: 900_000, businessKind: "SALE" });
    expect(sale).toMatchObject({ businessKind: "SALE", businessCategory: null });
  });

  it("is refused before it reaches the queue when it breaks the rules the server also enforces", async () => {
    await expect(createEntry(db, { type: "EXPENSE", amountKobo: 100, businessKind: "SALE" })).rejects.toBeInstanceOf(EntryInputError); // a sale is money in
    await expect(createEntry(db, { type: "EXPENSE", amountKobo: 100, businessKind: "COST" })).rejects.toBeInstanceOf(EntryInputError); // a cost needs a category
    await expect(createEntry(db, { type: "INCOME", amountKobo: 100, businessKind: "SALE", businessCategory: "STOCK" })).rejects.toBeInstanceOf(EntryInputError);
    await expect(createEntry(db, { type: "EXPENSE", amountKobo: 100, businessCategory: "STOCK" })).rejects.toBeInstanceOf(EntryInputError); // a category with no kind
    expect(await db.outbox.count()).toBe(0);
    expect(await db.entries.count()).toBe(0);
  });

  it("syncs with its kind and category, and a personal entry syncs with both empty", async () => {
    const cost = await createEntry(db, { type: "EXPENSE", amountKobo: 300_000, businessKind: "COST", businessCategory: "TRANSPORT" });
    const personal = await createEntry(db, { type: "EXPENSE", amountKobo: 50_000, categoryId: "cat_food" });
    const { payloads, send } = sent();
    expect(await syncOutbox(db, send)).toMatchObject({ state: "synced", sent: 2 });
    const byId = Object.fromEntries(payloads.map((p) => [p.id as string, p]));
    expect(byId[cost.id]).toMatchObject({ businessKind: "COST", businessCategory: "TRANSPORT", categoryId: null, debtId: null });
    expect(byId[personal.id]).toMatchObject({ businessKind: null, businessCategory: null, categoryId: "cat_food" });
  });

  it("keeps its kind and category when the server's copy comes back", async () => {
    const cost = await createEntry(db, { type: "EXPENSE", amountKobo: 300_000, businessKind: "COST", businessCategory: "RENT" });
    await syncOutbox(db, sent().send);
    await pullChanges(db, once(fromServer({ id: cost.id, type: "EXPENSE", amountKobo: 300_000, businessKind: "COST", businessCategory: "RENT", clientUpdatedAt: cost.clientUpdatedAt })));
    expect(await db.entries.get(cost.id)).toMatchObject({ businessKind: "COST", businessCategory: "RENT", synced: true });
  });

  it("is shown as personal when the server saved it as personal (a person with no business)", async () => {
    const sale = await createEntry(db, { type: "INCOME", amountKobo: 900_000, businessKind: "SALE" });
    await syncOutbox(db, sent().send);
    await pullChanges(db, once(fromServer({ id: sale.id, amountKobo: 900_000, businessKind: null, clientUpdatedAt: sale.clientUpdatedAt })));
    expect(await db.entries.get(sale.id)).toMatchObject({ businessKind: null, businessCategory: null });
  });

  it("arrives from another phone or WhatsApp with its kind", async () => {
    await pullChanges(db, once(fromServer({ id: "wa-1", businessKind: "SALE" })));
    expect(await db.entries.get("wa-1")).toMatchObject({ businessKind: "SALE", businessCategory: null, categoryId: null });
  });
});

describe("changing a business entry", () => {
  it("a new kind alone brings its type, and leaving COST drops the category", async () => {
    const cost = await createEntry(db, { type: "EXPENSE", amountKobo: 300_000, businessKind: "COST", businessCategory: "STOCK" });
    const draw = await editEntry(db, cost.id, { businessKind: "OWNER_DRAW" });
    expect(draw).toMatchObject({ type: "EXPENSE", businessKind: "OWNER_DRAW", businessCategory: null });
    const sale = await editEntry(db, cost.id, { businessKind: "SALE" });
    expect(sale).toMatchObject({ type: "INCOME", businessKind: "SALE" });
  });

  it("null moves it back to personal, and what is sent says so", async () => {
    const sale = await createEntry(db, { type: "INCOME", amountKobo: 900_000, businessKind: "SALE" });
    await syncOutbox(db, sent().send);
    const back = await editEntry(db, sale.id, { businessKind: null, categoryId: "cat_other" });
    expect(back).toMatchObject({ type: "INCOME", businessKind: null, businessCategory: null, categoryId: "cat_other" });
    const { payloads, send } = sent();
    await syncOutbox(db, send);
    expect(payloads[0]).toMatchObject({ id: sale.id, businessKind: null, businessCategory: null });
  });

  it("an edit of the amount keeps the entry a business one", async () => {
    const sale = await createEntry(db, { type: "INCOME", amountKobo: 900_000, businessKind: "SALE" });
    await syncOutbox(db, sent().send);
    await editEntry(db, sale.id, { amountKobo: 950_000 });
    const { payloads, send } = sent();
    await syncOutbox(db, send);
    expect(payloads[0]).toMatchObject({ amountKobo: 950_000, businessKind: "SALE" });
  });

  it("refuses a change that would break the rules, leaving the entry as it was", async () => {
    const cost = await createEntry(db, { type: "EXPENSE", amountKobo: 300_000, businessKind: "COST", businessCategory: "STOCK" });
    await expect(editEntry(db, cost.id, { type: "INCOME" })).rejects.toBeInstanceOf(EntryInputError);
    expect(await db.entries.get(cost.id)).toMatchObject({ type: "EXPENSE", businessKind: "COST" });
  });
});

describe("the personal side of a business withdrawal", () => {
  it("is not made on the phone: it appears once the server has made it, with the id the withdrawal's id predicts", async () => {
    const draw = await createEntry(db, { type: "EXPENSE", amountKobo: 700_000, businessKind: "OWNER_DRAW" });
    // offline: only the withdrawal exists, and it is a business entry, so no personal screen counts it yet
    expect((await recentEntries(db, 50, "all")).map((e) => e.id)).toEqual([draw.id]);
    expect(await recentEntries(db)).toEqual([]); // and no personal screen has anything yet
    await syncOutbox(db, sent().send);
    const twinId = pairedEntryId(draw.id);
    await pullChanges(db, once(fromServer({ id: twinId, categoryId: FROM_MY_BUSINESS_CATEGORY_ID, amountKobo: 700_000, source: "MANUAL" })));
    expect((await db.entries.get(twinId))).toMatchObject({ type: "INCOME", categoryId: FROM_MY_BUSINESS_CATEGORY_ID, businessKind: null, synced: true });
  });

  it("cannot be edited or deleted on its own, so nothing unsendable is ever queued", async () => {
    const twinId = pairedEntryId("5b4d0e3a-7c69-4f20-9d8c-3e4f5a6b7c8d");
    await pullChanges(db, once(fromServer({ id: twinId, categoryId: FROM_MY_BUSINESS_CATEGORY_ID })));
    await expect(editEntry(db, twinId, { amountKobo: 1 })).rejects.toBeInstanceOf(EntryInputError);
    await expect(removeEntry(db, twinId)).rejects.toBeInstanceOf(EntryInputError);
    expect(await db.outbox.count()).toBe(0);
    expect((await db.entries.get(twinId))?.deleted).toBe(false);
  });

  it("goes away when the server says the withdrawal was deleted", async () => {
    const twinId = pairedEntryId("5b4d0e3a-7c69-4f20-9d8c-3e4f5a6b7c8d");
    await pullChanges(db, once(fromServer({ id: twinId, categoryId: FROM_MY_BUSINESS_CATEGORY_ID })));
    await pullChanges(db, once(fromServer({ id: twinId, categoryId: FROM_MY_BUSINESS_CATEGORY_ID, deletedAt: new Date(Date.now() + 120_000).toISOString(), clientUpdatedAt: new Date(Date.now() + 120_000).toISOString(), updatedAt: new Date(Date.now() + 120_000).toISOString() })));
    expect(await recentEntries(db)).toEqual([]);
  });
});
