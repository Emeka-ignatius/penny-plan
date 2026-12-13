import "fake-indexeddb/auto";
import Dexie from "dexie";
import { describe, expect, it } from "vitest";
import { PennyPlanDb } from "./db";
import { createDebt, listDebts, recordRepayment } from "./debts";
import { createEntry, hasUnsynced, outboxCounts, recentEntries } from "./outbox";
import { syncOutbox, type SendFn, type SyncResult } from "./sync";

/** The database exactly as it was before debts existed (version 1), made here so the upgrade is tested against the real old shape. */
class VersionOneDb extends Dexie {
  constructor(name: string) {
    super(name);
    this.version(1).stores({ entries: "id, occurredAt", outbox: "++seq, entryId, status", meta: "key" });
  }
}

const oldEntry = (id: string, synced: boolean) => ({ id, type: "EXPENSE", amountKobo: 150_000, categoryId: "cat_food", accountId: null, occurredAt: new Date().toISOString(), note: "rice", counterparty: null, source: "MANUAL", confidence: null, clientUpdatedAt: new Date().toISOString(), deleted: false, synced });
const oldPayload = (id: string) => ({ id, type: "EXPENSE", amountKobo: 150_000, occurredAt: new Date().toISOString(), categoryId: "cat_food", accountId: null, note: "rice", counterparty: null, source: "MANUAL", confidence: null, clientUpdatedAt: new Date().toISOString(), deleted: false });

describe("upgrading a phone that already holds entries (version 1 to the current version)", () => {
  async function oldPhone(name: string) {
    const v1 = new VersionOneDb(name);
    await v1.open();
    await v1.table("entries").bulkAdd([oldEntry("sent-1", true), oldEntry("unsent-1", false), oldEntry("unsent-2", false)]);
    await v1.table("outbox").bulkAdd([
      { entryId: "unsent-1", payload: oldPayload("unsent-1"), createdAt: new Date().toISOString(), status: "pending", attempts: 0 },
      { entryId: "unsent-2", payload: oldPayload("unsent-2"), createdAt: new Date().toISOString(), status: "rejected", attempts: 2, error: { code: "BAD_REQUEST", message: "no" } },
    ]);
    await v1.table("meta").bulkAdd([{ key: "ownerId", value: "user-1" }, { key: "profile", value: "{\"name\":\"Ada\"}" }]);
    v1.close();
  }

  it("carries every entry, every unsent change and every saved setting forward untouched", async () => {
    const name = `old-phone-${Math.random()}`;
    await oldPhone(name);
    const db = new PennyPlanDb(name);
    await db.open();

    expect(db.verno).toBe(3);
    expect((await db.entries.toArray()).map((e) => e.id).sort()).toEqual(["sent-1", "unsent-1", "unsent-2"]);
    expect(await db.entries.get("unsent-1")).toMatchObject({ amountKobo: 150_000, note: "rice", synced: false });
    expect((await db.outbox.toArray()).map((o) => [o.entryId, o.status, o.attempts])).toEqual([["unsent-1", "pending", 0], ["unsent-2", "rejected", 2]]);
    expect((await db.outbox.where("status").equals("rejected").first())?.error).toMatchObject({ code: "BAD_REQUEST" });
    expect((await db.meta.get("ownerId"))?.value).toBe("user-1");
    expect((await db.meta.get("profile"))?.value).toContain("Ada");
    expect(await hasUnsynced(db)).toBe(true);
    expect(await outboxCounts(db)).toEqual({ pending: 1, rejected: 1 });
    db.close();
  });

  it("starts with empty debt tables and an entries index on debtId, and entries from before debts show as not linked", async () => {
    const name = `old-phone-${Math.random()}`;
    await oldPhone(name);
    const db = new PennyPlanDb(name);
    await db.open();
    expect([await db.debts.count(), await db.debtIncreases.count(), await db.debtOutbox.count()]).toEqual([0, 0, 0]);
    expect(db.entries.schema.idxByName.debtId).toBeDefined();
    expect((await recentEntries(db)).every((e) => !e.debtId)).toBe(true);
    expect(await listDebts(db)).toEqual([]);
    db.close();
  });

  it("still sends the old unsent entry after the upgrade, exactly as it was written, and debts work alongside it", async () => {
    const name = `old-phone-${Math.random()}`;
    await oldPhone(name);
    const db = new PennyPlanDb(name);
    await db.open();

    const d = await createDebt(db, { personName: "Tunde", initialKobo: 5_000_000 });
    const paid = await recordRepayment(db, d.id, { amountKobo: 2_000_000 });
    const sent: string[] = [];
    const sendEntries: SendFn = async (entries) => {
      sent.push(...entries.map((e) => e.id));
      return { status: 200, results: entries.map((e) => ({ id: e.id, status: "created" })) as SyncResult[] };
    };
    const outcome = await syncOutbox(db, sendEntries, async (items) => ({ status: 200, results: items.map((i) => ({ id: i.id, kind: i.kind, status: "created" })) as never }));
    expect(outcome).toEqual({ state: "synced", sent: 3, rejected: 0 }); // the debt, the old unsent entry, the repayment
    expect(sent).toEqual(["unsent-1", paid.id]);
    expect((await db.outbox.where("status").equals("rejected").count())).toBe(1); // the refused old entry is still there for the person to fix
    expect((await listDebts(db))[0].figures).toMatchObject({ paidKobo: 2_000_000, remainingKobo: 3_000_000 });
    db.close();
  });

  it("opening the upgraded phone a second time changes nothing", async () => {
    const name = `old-phone-${Math.random()}`;
    await oldPhone(name);
    const first = new PennyPlanDb(name);
    await first.open();
    const before = await first.entries.toArray();
    first.close();
    const second = new PennyPlanDb(name);
    await second.open();
    expect(await second.entries.toArray()).toEqual(before);
    second.close();
  });
});

/** The database exactly as it was with debts but before Business mode (version 2). */
class VersionTwoDb extends Dexie {
  constructor(name: string) {
    super(name);
    this.version(1).stores({ entries: "id, occurredAt", outbox: "++seq, entryId, status", meta: "key" });
    this.version(2).stores({ entries: "id, occurredAt, debtId", debts: "id", debtIncreases: "id, debtId", debtOutbox: "++seq, itemId, status" });
  }
}

describe("upgrading a phone that already holds debts (version 2 to version 3, Business mode)", () => {
  async function phoneWithDebts(name: string) {
    const v2 = new VersionTwoDb(name);
    await v2.open();
    await v2.table("entries").bulkAdd([
      oldEntry("sent-1", true),
      oldEntry("unsent-1", false),
      { ...oldEntry("repay-1", false), debtId: "debt-1", categoryId: "debt_repayment" },
    ]);
    await v2.table("outbox").bulkAdd([
      { entryId: "unsent-1", payload: oldPayload("unsent-1"), createdAt: new Date().toISOString(), status: "pending", attempts: 0 },
      { entryId: "repay-1", payload: { ...oldPayload("repay-1"), debtId: "debt-1", categoryId: "debt_repayment" }, createdAt: new Date().toISOString(), status: "rejected", attempts: 1, error: { code: "BAD_REQUEST", message: "no" } },
    ]);
    await v2.table("debts").add({ id: "debt-1", direction: "I_OWE", personName: "Tunde", initialKobo: 5_000_000, dueOn: null, note: null, forgivenAt: null, celebratedAt: null, clientUpdatedAt: new Date().toISOString(), deleted: false, synced: false });
    await v2.table("debtIncreases").add({ id: "inc-1", debtId: "debt-1", amountKobo: 100_000, addedOn: "2026-12-01", note: null, clientUpdatedAt: new Date().toISOString(), deleted: false, synced: true });
    await v2.table("debtOutbox").add({ itemId: "debt-1", payload: { kind: "debt", id: "debt-1" }, createdAt: new Date().toISOString(), status: "pending", attempts: 0 });
    await v2.table("meta").add({ key: "ownerId", value: "user-1" });
    v2.close();
  }

  it("carries every entry, debt, unsent change and setting forward untouched", async () => {
    const name = `v2-phone-${Math.random()}`;
    await phoneWithDebts(name);
    const db = new PennyPlanDb(name);
    await db.open();
    expect(db.verno).toBe(3);
    expect((await db.entries.toArray()).map((e) => e.id).sort()).toEqual(["repay-1", "sent-1", "unsent-1"]);
    expect(await db.entries.get("repay-1")).toMatchObject({ debtId: "debt-1", categoryId: "debt_repayment", synced: false });
    expect((await db.outbox.toArray()).map((o) => [o.entryId, o.status])).toEqual([["unsent-1", "pending"], ["repay-1", "rejected"]]);
    expect(await db.debts.count()).toBe(1);
    expect((await db.debts.get("debt-1"))?.personName).toBe("Tunde");
    expect(await db.debtIncreases.count()).toBe(1);
    expect(await db.debtOutbox.count()).toBe(1);
    expect((await db.meta.get("ownerId"))?.value).toBe("user-1");
    expect(await outboxCounts(db)).toEqual({ pending: 2, rejected: 1 });
    db.close();
  });

  it("indexes entries by business kind, keeps the debt index, and shows old entries as personal", async () => {
    const name = `v2-phone-${Math.random()}`;
    await phoneWithDebts(name);
    const db = new PennyPlanDb(name);
    await db.open();
    expect(db.entries.schema.idxByName.businessKind).toBeDefined();
    expect(db.entries.schema.idxByName.debtId).toBeDefined();
    expect((await recentEntries(db)).every((e) => !e.businessKind && !e.businessCategory)).toBe(true);
    expect(await db.entries.where("businessKind").anyOf("SALE", "COST", "CAPITAL_IN", "OWNER_DRAW").count()).toBe(0); // an old row is simply not a business entry
    db.close();
  });

  it("sends the old unsent entry as personal, and a business entry made after the upgrade keeps its kind", async () => {
    const name = `v2-phone-${Math.random()}`;
    await phoneWithDebts(name);
    const db = new PennyPlanDb(name);
    await db.open();
    const sale = await createEntry(db, { type: "INCOME", amountKobo: 800_000, businessKind: "SALE" });
    const seen: Record<string, unknown>[] = [];
    const send: SendFn = async (entries) => {
      seen.push(...(entries as unknown as Record<string, unknown>[]));
      return { status: 200, results: entries.map((e) => ({ id: e.id, status: "created" })) as SyncResult[] };
    };
    await syncOutbox(db, send, async (items) => ({ status: 200, results: items.map((i) => ({ id: i.id, kind: i.kind, status: "created" })) as never }));
    const byId = Object.fromEntries(seen.map((p) => [p.id as string, p]));
    // (queued before the upgrade, so sent exactly as written: the fields are absent, which the API reads as personal)
    expect(byId["unsent-1"].businessKind ?? null).toBeNull();
    expect(byId["unsent-1"].businessCategory ?? null).toBeNull();
    expect(byId[sale.id]).toMatchObject({ businessKind: "SALE", businessCategory: null, categoryId: null, debtId: null });
    db.close();
  });
});
