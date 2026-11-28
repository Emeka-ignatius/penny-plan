import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PennyPlanDb, type ServerEntry } from "./db";
import { createEntry, recentEntries } from "./outbox";
import { clearLocalData } from "./owner";
import { pullChanges, type FetchChanges } from "./pull";

let db: PennyPlanDb;
let n = 0;
beforeEach(async () => {
  db = new PennyPlanDb(`pull-${++n}-${Math.random()}`);
  await db.open();
});

const server = (id: string, occurredAt: string, updatedAt: string, deletedAt: string | null = null) =>
  ({ id, type: "EXPENSE", amountKobo: 100, categoryId: null, accountId: null, occurredAt, note: null, counterparty: null, source: "RECEIPT", confidence: null, clientUpdatedAt: updatedAt, updatedAt, deletedAt }) as unknown as ServerEntry;

const once = (...items: ServerEntry[]) => vi.fn<FetchChanges>(async () => ({ items, nextCursor: null }));

describe("catching up with changes made elsewhere", () => {
  it("brings an entry dated long ago onto a phone that already has newer ones", async () => {
    for (let i = 0; i < 60; i++) await createEntry(db, { type: "EXPENSE", amountKobo: 100 + i });
    await pullChanges(db, once(server("old-receipt", "2025-11-24T11:00:00.000Z", "2026-11-24T22:34:00.000Z")));
    expect((await recentEntries(db, 1000)).map((e) => e.id)).toContain("old-receipt");
  });

  it("asks for everything the first time, then only from a little before the last change seen", async () => {
    const first = once(server("a", "2026-11-01T11:00:00.000Z", "2026-11-20T10:00:00.000Z"));
    await pullChanges(db, first);
    expect(first).toHaveBeenCalledWith({ limit: 100 });
    const second = once();
    await pullChanges(db, second);
    expect(second).toHaveBeenCalledWith({ limit: 100, since: "2026-11-20T09:55:00.000Z" });
  });

  it("removes an entry that was undone on WhatsApp", async () => {
    await pullChanges(db, once(server("a", "2026-11-20T11:00:00.000Z", "2026-11-20T10:00:00.000Z")));
    await pullChanges(db, once(server("a", "2026-11-20T11:00:00.000Z", "2026-11-20T10:05:00.000Z", "2026-11-20T10:05:00.000Z")));
    expect(await recentEntries(db)).toEqual([]);
  });

  it("reads every page, and resumes after a connection drops part way", async () => {
    const drops = vi
      .fn<FetchChanges>()
      .mockResolvedValueOnce({ items: [server("a", "2026-11-01T11:00:00.000Z", "2026-11-10T10:00:00.000Z")], nextCursor: "p2" })
      .mockRejectedValueOnce(new Error("no signal"));
    await expect(pullChanges(db, drops)).rejects.toThrow("no signal");
    expect(drops).toHaveBeenLastCalledWith({ limit: 100, cursor: "p2" });
    const again = once();
    await pullChanges(db, again);
    expect(again).toHaveBeenCalledWith({ limit: 100, since: "2026-11-10T09:55:00.000Z" });
  });

  it("starts from the beginning again after the phone is cleared for someone else", async () => {
    await pullChanges(db, once(server("a", "2026-11-01T11:00:00.000Z", "2026-11-20T10:00:00.000Z")));
    await clearLocalData(db);
    const fetch = once();
    await pullChanges(db, fetch);
    expect(fetch).toHaveBeenCalledWith({ limit: 100 });
  });
});
