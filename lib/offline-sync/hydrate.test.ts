import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { PennyPlanDb, type ServerEntry } from "./db";
import { mergeServerEntries } from "./hydrate";
import { createEntry, editEntry, recentEntries } from "./outbox";

let db: PennyPlanDb;
let n = 0;
beforeEach(async () => {
  db = new PennyPlanDb(`hydrate-${++n}-${Math.random()}`);
  await db.open();
});

const server = (id: string, amountKobo: number, clientUpdatedAt = new Date().toISOString(), deletedAt: string | null = null) =>
  ({ id, type: "EXPENSE", amountKobo, categoryId: null, accountId: null, occurredAt: new Date().toISOString(), note: null, counterparty: null, source: "MANUAL", confidence: null, clientUpdatedAt, deletedAt }) as unknown as ServerEntry;

describe("bringing the server's entries onto this phone", () => {
  it("adds entries this phone has never seen", async () => {
    expect(await mergeServerEntries(db, [server("a", 100), server("b", 200)])).toBe(2);
    expect((await recentEntries(db)).map((e) => e.amountKobo).sort()).toEqual([100, 200]);
  });

  it("never overwrites an entry that is still waiting to be sent", async () => {
    const e = await createEntry(db, { type: "EXPENSE", amountKobo: 500 });
    await mergeServerEntries(db, [server(e.id, 999, new Date(Date.now() + 60_000).toISOString())]);
    expect((await db.entries.get(e.id))?.amountKobo).toBe(500);
  });

  it("keeps a newer edit made on this phone", async () => {
    await mergeServerEntries(db, [server("x", 100, "2026-01-01T00:00:00.000Z")]);
    await editEntry(db, "x", { amountKobo: 300 });
    await db.outbox.clear(); // pretend it was sent
    await mergeServerEntries(db, [server("x", 100, "2026-01-01T00:00:00.000Z")]);
    expect((await db.entries.get("x"))?.amountKobo).toBe(300);
  });

  it("takes a newer version from another device, including a deletion", async () => {
    await mergeServerEntries(db, [server("x", 100, "2026-01-01T00:00:00.000Z")]);
    await mergeServerEntries(db, [server("x", 100, "2026-02-01T00:00:00.000Z", "2026-02-01T00:00:00.000Z")]);
    expect((await db.entries.get("x"))?.deleted).toBe(true);
    expect(await recentEntries(db)).toEqual([]);
  });

  it("does nothing the second time", async () => {
    const list = [server("a", 100, "2026-01-01T00:00:00.000Z")];
    await mergeServerEntries(db, list);
    expect(await mergeServerEntries(db, list)).toBe(0);
  });
});
