import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { PennyPlanDb, type ServerDebtRow } from "./db";
import { addIncrease, createDebt, editDebt, recordRepayment } from "./debts";
import { createEntry, outboxCounts } from "./outbox";
import { syncOutbox, type DebtSyncResult, type SendDebtsFn, type SendFn, type SyncResult } from "./sync";

let db: PennyPlanDb;
let n = 0;
beforeEach(async () => {
  db = new PennyPlanDb(`sync-debts-${++n}-${Math.random()}`);
  await db.open();
});

const entryResults = (entries: { id: string }[], status: SyncResult["status"] = "created") => entries.map((e) => ({ id: e.id, status })) as SyncResult[];
const debtResults = (items: { id: string; kind: string }[], status: DebtSyncResult["status"] = "created") => items.map((i) => ({ id: i.id, kind: i.kind, status })) as DebtSyncResult[];

/** A server that accepts everything and writes down the order in which it heard things. */
function recorder() {
  const heard: string[] = [];
  const sendEntries: SendFn = async (entries) => {
    heard.push(...entries.map((e) => `entry:${e.id}`));
    return { status: 200, results: entryResults(entries) };
  };
  const sendDebts: SendDebtsFn = async (items) => {
    heard.push(...items.map((i) => `${i.kind}:${i.id}`));
    return { status: 200, results: debtResults(items) };
  };
  return { heard, sendEntries, sendDebts };
}

const serverRow = (id: string, over: Record<string, unknown> = {}) =>
  ({ id, direction: "I_OWE", personName: "Server's name", initialKobo: 900, dueOn: null, note: null, forgivenAt: null, celebratedAt: null, clientUpdatedAt: new Date(Date.now() + 60_000).toISOString(), createdAt: new Date().toISOString(), deletedAt: null, ...over }) as unknown as ServerDebtRow;

describe("debts always go to the server before the entries that repay them", () => {
  it("sends the debt, its 'borrowed more' and then the repayment, in that order, even when the repayment was typed in between", async () => {
    const d = await createDebt(db, { personName: "Tunde", initialKobo: 5_000_000 });
    const plain = await createEntry(db, { type: "EXPENSE", amountKobo: 300 }); // an ordinary entry made first
    const paid = await recordRepayment(db, d.id, { amountKobo: 2_000_000 });
    const more = await addIncrease(db, d.id, { amountKobo: 100 });
    const { heard, sendEntries, sendDebts } = recorder();
    const outcome = await syncOutbox(db, sendEntries, sendDebts);
    expect(heard).toEqual([`debt:${d.id}`, `increase:${more.id}`, `entry:${plain.id}`, `entry:${paid.id}`]);
    expect(outcome).toEqual({ state: "synced", sent: 4, rejected: 0 });
    expect(await outboxCounts(db)).toEqual({ pending: 0, rejected: 0 });
    expect((await db.debts.get(d.id))?.synced).toBe(true);
    expect((await db.entries.get(paid.id))?.synced).toBe(true);
  });

  it("with no signal for the debts, sends NO entries this time, loses nothing, and says it is offline", async () => {
    const d = await createDebt(db, { personName: "Tunde", initialKobo: 5_000_000 });
    await recordRepayment(db, d.id, { amountKobo: 2_000_000 });
    const heard: string[] = [];
    const outcome = await syncOutbox(
      db,
      async (entries) => {
        heard.push("entries");
        return { status: 200, results: entryResults(entries) };
      },
      async () => {
        throw new Error("no signal");
      },
    );
    expect(outcome).toEqual({ state: "offline", pending: 2 });
    expect(heard).toEqual([]);
    expect(await outboxCounts(db)).toEqual({ pending: 2, rejected: 0 });
  });

  it("when the sign-in has expired for the debts, the entries wait and nothing is touched", async () => {
    const d = await createDebt(db, { personName: "Tunde", initialKobo: 5_000_000 });
    await recordRepayment(db, d.id, { amountKobo: 100 });
    let entriesSent = 0;
    const outcome = await syncOutbox(db, async (e) => ((entriesSent += e.length), { status: 200, results: entryResults(e) }), async () => ({ status: 401, error: { code: "X", message: "x" } }));
    expect(outcome).toMatchObject({ state: "needs-signin", pending: 2 });
    expect(entriesSent).toBe(0);
    expect(await db.debtOutbox.count()).toBe(1);
    expect(await db.outbox.count()).toBe(1);
  });

  it.each([
    ["the server is busy", 503],
    ["too many requests", 429],
    ["the call is refused", 403],
    ["the server does not have the debts route yet", 404],
  ])("when %s for the debts, ordinary entries still go, repayments wait, and nothing is lost", async (_label, status) => {
    const d = await createDebt(db, { personName: "Tunde", initialKobo: 5_000_000 });
    const paid = await recordRepayment(db, d.id, { amountKobo: 100 });
    const plain = await createEntry(db, { type: "EXPENSE", amountKobo: 300 });
    const heard: string[] = [];
    const sendEntries: SendFn = async (e) => (heard.push(...e.map((x) => x.id)), { status: 200, results: entryResults(e) });
    const outcome = await syncOutbox(db, sendEntries, async () => ({ status, error: { code: "X", message: "x" } }));
    expect(outcome.state).not.toBe("blocked");
    expect(outcome.state).not.toBe("needs-signin");
    expect(heard).toEqual([plain.id]);
    expect(await db.debtOutbox.count()).toBe(1);
    expect((await db.outbox.toArray()).map((o) => o.entryId)).toEqual([paid.id]);
    // once the debts get through, the held repayment follows, after its debt
    const again = recorder();
    expect((await syncOutbox(db, again.sendEntries, again.sendDebts)).state).toBe("synced");
    expect(again.heard).toEqual([`debt:${d.id}`, `entry:${paid.id}`]);
    expect(await outboxCounts(db)).toEqual({ pending: 0, rejected: 0 });
  });

  it("when the entries cannot be sent after the debts were, the debts stay sent and are never sent twice", async () => {
    const d = await createDebt(db, { personName: "Tunde", initialKobo: 5_000_000 });
    await recordRepayment(db, d.id, { amountKobo: 100 });
    const debtCalls: number[] = [];
    const sendDebts: SendDebtsFn = async (items) => (debtCalls.push(items.length), { status: 200, results: debtResults(items) });
    const down: SendFn = async () => {
      throw new Error("dropped");
    };
    expect((await syncOutbox(db, down, sendDebts)).state).toBe("offline");
    expect(await db.debtOutbox.count()).toBe(0);
    const { heard, sendEntries } = recorder();
    expect((await syncOutbox(db, sendEntries, sendDebts)).state).toBe("synced");
    expect(debtCalls).toEqual([1]); // the debt was not sent a second time
    expect(heard).toHaveLength(1);
  });

  it("leaves the debt queue alone when no debt sender is given (older callers keep working)", async () => {
    await createDebt(db, { personName: "Tunde", initialKobo: 100 });
    await createEntry(db, { type: "EXPENSE", amountKobo: 100 });
    const { heard, sendEntries } = recorder();
    expect(await syncOutbox(db, sendEntries)).toEqual({ state: "synced", sent: 1, rejected: 0 });
    expect(heard).toHaveLength(1);
    expect(await db.debtOutbox.count()).toBe(1);
  });
});

describe("what the server says about a debt", () => {
  it("keeps a refused change with its reason, tells the person, and still sends the entries", async () => {
    const d = await createDebt(db, { personName: "Tunde", initialKobo: 100 });
    const e = await createEntry(db, { type: "EXPENSE", amountKobo: 100 });
    const outcome = await syncOutbox(
      db,
      async (entries) => ({ status: 200, results: entryResults(entries) }),
      async (items) => ({ status: 200, results: items.map((i) => ({ id: i.id, kind: i.kind, status: "rejected", error: { code: "TOO_MANY_DEBTS", message: "You can keep up to 200 debts." } })) as DebtSyncResult[] }),
    );
    expect(outcome).toEqual({ state: "synced", sent: 2, rejected: 1 });
    const kept = await db.debtOutbox.toArray();
    expect(kept).toHaveLength(1);
    expect(kept[0]).toMatchObject({ itemId: d.id, status: "rejected", attempts: 1, error: { code: "TOO_MANY_DEBTS" } });
    expect((await db.entries.get(e.id))?.synced).toBe(true);
    expect(await outboxCounts(db)).toEqual({ pending: 0, rejected: 1 });
  });

  it("when another phone made a newer edit, takes the server's version of the debt", async () => {
    const d = await createDebt(db, { personName: "Mine", initialKobo: 100 });
    const outcome = await syncOutbox(db, async (e) => ({ status: 200, results: entryResults(e) }), async (items) => ({ status: 200, results: [{ id: items[0].id, kind: "debt", status: "stale", debt: serverRow(d.id, { personName: "Newer elsewhere" }) }] }));
    expect(outcome.state).toBe("synced");
    expect(await db.debts.get(d.id)).toMatchObject({ personName: "Newer elsewhere", synced: true });
  });

  it("but never replaces a newer change still queued on this phone with an older answer", async () => {
    const d = await createDebt(db, { personName: "Mine", initialKobo: 100 });
    const calls: string[] = [];
    let nameWhenFirstAnswerArrived = "";
    await syncOutbox(db, async (e) => ({ status: 200, results: entryResults(e) }), async (items) => {
      calls.push(items.map((i) => (i.kind === "debt" ? i.personName : "")).join());
      if (calls.length === 1) {
        await editDebt(db, d.id, { personName: "Edited while sending" }); // the person edits during the first call
        return { status: 200, results: [{ id: items[0].id, kind: "debt", status: "stale", debt: serverRow(d.id, { personName: "Older answer" }) }] };
      }
      nameWhenFirstAnswerArrived = (await db.debts.get(d.id))!.personName;
      return { status: 200, results: debtResults(items, "updated") };
    });
    expect(nameWhenFirstAnswerArrived).toBe("Edited while sending"); // the older answer did not overwrite the newer edit
    expect(calls).toEqual(["Mine", "Edited while sending"]); // and the edit still went to the server, as its own change
    expect(await db.debts.get(d.id)).toMatchObject({ personName: "Edited while sending", synced: true });
    expect(await db.debtOutbox.count()).toBe(0);
  });

  it("does not mark a debt as sent while a newer change to it is still waiting", async () => {
    const d = await createDebt(db, { personName: "Tunde", initialKobo: 100 });
    await syncOutbox(db, async (e) => ({ status: 200, results: entryResults(e) }), async (items) => {
      await editDebt(db, d.id, { note: "added during the call" });
      return { status: 200, results: debtResults(items) };
    });
    expect((await db.debts.get(d.id))?.synced).toBe(false);
  });

  it("halves a batch the server says is too big, and gets everything through once", async () => {
    for (let i = 0; i < 4; i++) await createDebt(db, { personName: `Person ${i}`, initialKobo: 100 });
    const sizes: number[] = [];
    const sendDebts: SendDebtsFn = async (items) => {
      sizes.push(items.length);
      return items.length > 2 ? { status: 413 } : { status: 200, results: debtResults(items) };
    };
    const outcome = await syncOutbox(db, async (e) => ({ status: 200, results: entryResults(e) }), sendDebts);
    expect(outcome).toEqual({ state: "synced", sent: 4, rejected: 0 });
    expect(sizes).toEqual([4, 2, 2]);
  });

  it("trusts none of an answer that does not match what was sent", async () => {
    await createDebt(db, { personName: "Tunde", initialKobo: 100 });
    const outcome = await syncOutbox(db, async (e) => ({ status: 200, results: entryResults(e) }), async () => ({ status: 200, results: [] }));
    expect(outcome).toEqual({ state: "nothing" }); // quiet: the debt stays queued and is tried again
    expect(await db.debtOutbox.count()).toBe(1);
  });

  it("reports nothing to do when both queues are empty", async () => {
    const { sendEntries, sendDebts } = recorder();
    expect(await syncOutbox(db, sendEntries, sendDebts)).toEqual({ state: "nothing" });
  });
});
