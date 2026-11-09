import "fake-indexeddb/auto";
import Dexie from "dexie";
import { describe, expect, it } from "vitest";
import { PennyPlanDb } from "./db";
import { createDebt, listDebts, recordRepayment } from "./debts";
import { hasUnsynced, outboxCounts, recentEntries } from "./outbox";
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

describe("upgrading a phone that already holds entries (version 1 to version 2)", () => {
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

    expect(db.verno).toBe(2);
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
