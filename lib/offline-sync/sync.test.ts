import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { PennyPlanDb, type ServerEntry } from "./db";
import { createEntry, editEntry, hasUnsynced, outboxCounts, recentEntries, rejectedItems, removeEntry } from "./outbox";
import { bindOwner, clearLocalData, switchOwner } from "./owner";
import { syncOutbox, type SendFn, type SyncResult } from "./sync";

let db: PennyPlanDb;
let n = 0;
beforeEach(async () => {
  db = new PennyPlanDb(`test-${++n}-${Math.random()}`);
  await db.open();
});

const ok = (status: SyncResult["status"] = "created") => (entries: { id: string }[]) => entries.map((e) => ({ id: e.id, status })) as SyncResult[];
const accept: SendFn = async (entries) => ({ status: 200, results: ok()(entries) });

const serverCopy = (id: string, amountKobo: number): ServerEntry =>
  ({
    id,
    type: "EXPENSE",
    amountKobo,
    categoryId: null,
    accountId: null,
    occurredAt: new Date().toISOString(),
    note: "from another phone",
    counterparty: null,
    source: "MANUAL",
    confidence: null,
    clientUpdatedAt: new Date(Date.now() + 60_000).toISOString(),
    deletedAt: null,
  }) as unknown as ServerEntry;

const add = (amountKobo = 150000) => createEntry(db, { type: "EXPENSE", amountKobo });

describe("syncing the queue", () => {
  it("does nothing when nothing is waiting", async () => {
    expect(await syncOutbox(db, accept)).toEqual({ state: "nothing" });
  });

  it("sends 20 entries logged offline, oldest first, and empties the queue", async () => {
    const ids: string[] = [];
    for (let i = 0; i < 20; i++) ids.push((await add(100 + i)).id);
    const seen: string[][] = [];
    const outcome = await syncOutbox(db, async (e) => {
      seen.push(e.map((x) => x.id));
      return { status: 200, results: ok()(e) };
    });
    expect(outcome).toEqual({ state: "synced", sent: 20, rejected: 0 });
    expect(seen.flat()).toEqual(ids);
    expect(await hasUnsynced(db)).toBe(false);
    expect((await recentEntries(db)).every((e) => e.synced)).toBe(true);
  });

  it("splits more than 200 entries into batches", async () => {
    for (let i = 0; i < 230; i++) await add(100 + i);
    const sizes: number[] = [];
    await syncOutbox(db, async (e) => {
      sizes.push(e.length);
      return { status: 200, results: ok()(e) };
    });
    expect(sizes).toEqual([200, 30]);
  });

  it("sends an edit and a deletion after the entry itself, in order", async () => {
    const e = await add();
    await editEntry(db, e.id, { amountKobo: 999 });
    await removeEntry(db, e.id);
    const sent: { amountKobo: number; deleted?: boolean }[] = [];
    await syncOutbox(db, async (batch) => {
      sent.push(...batch);
      return { status: 200, results: ok("updated")(batch) };
    });
    expect(sent.map((s) => [s.amountKobo, s.deleted])).toEqual([[150000, false], [999, false], [999, true]]);
  });

  it("treats a lost connection as offline and keeps everything", async () => {
    await add();
    await add();
    const outcome = await syncOutbox(db, async () => {
      throw new TypeError("fetch failed");
    });
    expect(outcome).toEqual({ state: "offline", pending: 2 });
    expect(await outboxCounts(db)).toEqual({ pending: 2, rejected: 0 });
  });

  it.each([429, 500, 502, 503, 408])("treats HTTP %d as try-later and keeps everything", async (status) => {
    await add();
    expect(await syncOutbox(db, async () => ({ status }))).toEqual({ state: "offline", pending: 1 });
    expect((await outboxCounts(db)).pending).toBe(1);
  });

  it("an expired sign-in stops sync and leaves every entry queued", async () => {
    await add();
    await add();
    const outcome = await syncOutbox(db, async () => ({ status: 401, error: { code: "SESSION_EXPIRED", message: "x" } }));
    expect(outcome).toEqual({ state: "needs-signin", pending: 2 });
    expect(await outboxCounts(db)).toEqual({ pending: 2, rejected: 0 });
    // after signing in, the same queue goes through
    expect(await syncOutbox(db, accept)).toEqual({ state: "synced", sent: 2, rejected: 0 });
  });

  it("a refused call (unconfirmed email) keeps entries and reports it", async () => {
    await add();
    const outcome = await syncOutbox(db, async () => ({ status: 403, error: { code: "FORBIDDEN", message: "verify" } }));
    expect(outcome).toMatchObject({ state: "blocked", pending: 1 });
    expect((await outboxCounts(db)).pending).toBe(1);
  });

  it("halves the batch when it is too large", async () => {
    for (let i = 0; i < 8; i++) await add(100 + i);
    const sizes: number[] = [];
    await syncOutbox(db, async (e) => {
      sizes.push(e.length);
      return e.length > 4 ? { status: 413 } : { status: 200, results: ok()(e) };
    });
    expect(sizes).toEqual([8, 4, 4]);
    expect(await hasUnsynced(db)).toBe(false);
  });

  it("trusts nothing if the answer does not match what was sent", async () => {
    await add();
    await add();
    const outcome = await syncOutbox(db, async (e) => ({ status: 200, results: ok()(e).slice(0, 1) }));
    expect(outcome.state).toBe("offline");
    expect((await outboxCounts(db)).pending).toBe(2);
  });
});

describe("never dropping an entry", () => {
  it("keeps a rejected entry, with the reason, and carries on with the rest", async () => {
    const bad = await add(100);
    await add(200);
    const outcome = await syncOutbox(db, async (e) => ({
      status: 200,
      results: e.map((x) => (x.id === bad.id ? { id: x.id, status: "rejected", error: { code: "BAD_REQUEST", message: "nope" } } : { id: x.id, status: "created" })) as SyncResult[],
    }));
    expect(outcome).toEqual({ state: "synced", sent: 2, rejected: 1 });
    expect(await outboxCounts(db)).toEqual({ pending: 0, rejected: 1 });
    expect((await rejectedItems(db))[0]).toMatchObject({ entryId: bad.id, error: { code: "BAD_REQUEST" } });
    expect(await hasUnsynced(db)).toBe(true);
  });

  it("does not resend a rejected entry on the next sync", async () => {
    await add();
    await syncOutbox(db, async (e) => ({ status: 200, results: [{ id: e[0].id, status: "rejected", error: { code: "X", message: "y" } }] as SyncResult[] }));
    let calls = 0;
    expect(await syncOutbox(db, async () => (calls++, { status: 200, results: [] }))).toEqual({ state: "nothing" });
    expect(calls).toBe(0);
  });

  it("editing a rejected entry replaces the refused version with the corrected one", async () => {
    const e = await add();
    await syncOutbox(db, async (b) => ({ status: 200, results: [{ id: b[0].id, status: "rejected", error: { code: "X", message: "y" } }] as SyncResult[] }));
    await editEntry(db, e.id, { amountKobo: 5000 });
    expect(await outboxCounts(db)).toEqual({ pending: 1, rejected: 0 });
  });

  it("survives a crash between sending and recording: the repeat is harmless", async () => {
    const e = await add();
    // first attempt: the server got it but the phone never heard back (the request threw)
    await syncOutbox(db, async () => {
      throw new TypeError("connection dropped");
    });
    expect((await outboxCounts(db)).pending).toBe(1);
    // second attempt: server says it already has it
    const outcome = await syncOutbox(db, async (b) => ({ status: 200, results: ok("unchanged")(b) }));
    expect(outcome).toEqual({ state: "synced", sent: 1, rejected: 0 });
    expect((await recentEntries(db))[0]).toMatchObject({ id: e.id, synced: true });
  });

  it("a stale answer replaces the local copy with the server's newer one", async () => {
    const e = await add(100);
    await syncOutbox(db, async (b) => ({ status: 200, results: [{ id: b[0].id, status: "stale", entry: serverCopy(e.id, 777) }] }));
    expect((await db.entries.get(e.id))).toMatchObject({ amountKobo: 777, note: "from another phone", synced: true });
    expect(await hasUnsynced(db)).toBe(false);
  });

  it("an edit made while a sync is in flight is not overwritten or lost", async () => {
    const e = await add(100);
    const sentAmounts: number[] = [];
    const outcome = await syncOutbox(db, async (b) => {
      sentAmounts.push(...b.map((x) => x.amountKobo));
      if (sentAmounts.length === 1) await editEntry(db, e.id, { amountKobo: 222 }); // the person edits mid-sync
      else expect((await db.entries.get(e.id))?.synced).toBe(false); // still waiting, so not shown as saved
      return { status: 200, results: ok()(b) };
    });
    // the older answer must not mark the newer edit as saved: the edit goes out next
    expect(sentAmounts).toEqual([100, 222]);
    expect(outcome).toMatchObject({ state: "synced", sent: 2 });
    expect(await db.entries.get(e.id)).toMatchObject({ amountKobo: 222, synced: true });
    expect(await hasUnsynced(db)).toBe(false);
  });
});

describe("sharing one sync", () => {
  it("callers at the same moment share one run", async () => {
    await add();
    let calls = 0;
    const slow: SendFn = async (b) => {
      calls++;
      await new Promise((r) => setTimeout(r, 20));
      return { status: 200, results: ok()(b) };
    };
    const [a, b] = await Promise.all([syncOutbox(db, slow), syncOutbox(db, slow)]);
    expect(calls).toBe(1);
    expect(a).toEqual(b);
  });
});

describe("a different person on the same phone", () => {
  it("binds the first account and accepts it again", async () => {
    expect(await bindOwner(db, "user-a")).toBe("ok");
    expect(await bindOwner(db, "user-a")).toBe("ok");
  });

  it("flags a different account instead of letting it inherit the queue", async () => {
    await bindOwner(db, "user-a");
    await add();
    expect(await bindOwner(db, "user-b")).toBe("mismatch");
    expect(await hasUnsynced(db)).toBe(true); // nothing was touched
  });

  it("clears everything only when asked", async () => {
    await bindOwner(db, "user-a");
    await add();
    await clearLocalData(db);
    expect(await hasUnsynced(db)).toBe(false);
    expect(await recentEntries(db)).toEqual([]);
    expect(await bindOwner(db, "user-b")).toBe("ok");
  });
});

describe("a different account signs in: nothing is asked, nothing is lost", () => {
  const who = () => `user-${Math.random().toString(36).slice(2)}`;

  it("lets the new person in at once when the other person had sent everything", async () => {
    const a = who();
    const b = who();
    await bindOwner(db, a);
    await db.entries.put({ id: "e1", type: "EXPENSE", amountKobo: 100, categoryId: null, accountId: null, occurredAt: new Date().toISOString(), note: null, counterparty: null, source: "MANUAL", confidence: null, clientUpdatedAt: new Date().toISOString(), deleted: false, synced: true });
    expect(await switchOwner(db, b)).toBe("ok");
    expect(await recentEntries(db)).toEqual([]); // the other person's copy is gone; theirs is on the server
    expect(await bindOwner(db, b)).toBe("ok");
  });

  it("sets the other person's unsent entry aside and gives it back when they return", async () => {
    const a = who();
    const b = who();
    await bindOwner(db, a);
    const mine = (await add()).id;
    expect(await switchOwner(db, b)).toBe("ok");
    expect(await hasUnsynced(db)).toBe(false); // never sent from the new account
    expect(await outboxCounts(db)).toEqual({ pending: 0, rejected: 0 });

    expect(await switchOwner(db, a)).toBe("ok");
    expect(await hasUnsynced(db)).toBe(true);
    expect((await recentEntries(db)).map((e) => e.id)).toContain(mine);
  });

  it("keeps a refused entry too, and each person's own unsent work stays with them", async () => {
    const a = who();
    const b = who();
    await bindOwner(db, a);
    const refused = (await add()).id;
    await syncOutbox(db, async (entries) => ({ status: 200, results: entries.map((e) => ({ id: e.id, status: "rejected", error: { code: "VALIDATION", message: "no" } })) as unknown as SyncResult[] }));
    expect((await outboxCounts(db)).rejected).toBe(1);

    await switchOwner(db, b);
    const theirs = (await add()).id;
    await switchOwner(db, a);
    expect((await rejectedItems(db)).map((r) => r.entryId)).toEqual([refused]);
    await switchOwner(db, b);
    expect((await recentEntries(db)).map((e) => e.id)).toEqual([theirs]);
  });

  it("changes nothing when it is the same person", async () => {
    const a = who();
    await bindOwner(db, a);
    await add();
    expect(await switchOwner(db, a)).toBe("ok");
    expect(await hasUnsynced(db)).toBe(true);
  });
});

describe("remembering who this phone belongs to", () => {
  it("opens with no signal using what was saved", async () => {
    const { saveProfile, savedProfile } = await import("./owner");
    expect(await savedProfile(db)).toEqual({ ownerId: null, name: null, lang: "EN" });
    await saveProfile(db, { id: "user-a", name: "Fusco", lang: "PCM" });
    expect(await savedProfile(db)).toEqual({ ownerId: "user-a", name: "Fusco", lang: "PCM" });
  });

  it("is wiped with everything else when the phone is cleared", async () => {
    const { saveProfile, savedProfile } = await import("./owner");
    await saveProfile(db, { id: "user-a", name: "Fusco", lang: "PCM" });
    await clearLocalData(db);
    expect((await savedProfile(db)).ownerId).toBeNull();
  });
});

describe("undoing a delete", () => {
  it("brings the entry back and sends the restored version after the deletion", async () => {
    const { restoreEntry } = await import("./outbox");
    const e = await add(777);
    await removeEntry(db, e.id);
    expect(await recentEntries(db)).toEqual([]);
    await restoreEntry(db, e.id);
    expect((await recentEntries(db)).map((x) => x.id)).toEqual([e.id]);
    const sent: { deleted?: boolean }[] = [];
    await syncOutbox(db, async (b) => {
      sent.push(...b);
      return { status: 200, results: ok("updated")(b) };
    });
    expect(sent.map((x) => x.deleted)).toEqual([false, true, false]);
    expect((await db.entries.get(e.id))?.synced).toBe(true);
  });

  it("does nothing for an entry that was never deleted", async () => {
    const { restoreEntry } = await import("./outbox");
    const e = await add();
    await restoreEntry(db, e.id);
    expect((await outboxCounts(db)).pending).toBe(1);
  });
});
