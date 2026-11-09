import type { DebtOutboxItem, DebtSyncItem, OutboxError, OutboxItem, PennyPlanDb, ServerDebtRow, ServerEntry, ServerIncrease, SyncPayload } from "./db";
import { debtFromServer, increaseFromServer } from "./debts-server";
import { fromServer } from "./outbox";

/** One result per entry we sent, in the same order (the API's contract). */
export interface SyncResult {
  id: string | null;
  status: "created" | "updated" | "unchanged" | "stale" | "rejected";
  entry?: ServerEntry;
  error?: OutboxError;
}

export interface SendResponse {
  /** the HTTP status of the sync call */
  status: number;
  results?: SyncResult[];
  /** the error body, when the call itself was refused */
  error?: OutboxError;
}

/** How the engine reaches the server. In the app it goes through our own proxy; tests plug in a fake. */
export type SendFn = (entries: SyncPayload[]) => Promise<SendResponse>;

/** One result per debt change we sent, in the same order (the API's contract). */
export interface DebtSyncResult {
  id: string | null;
  kind: "debt" | "increase" | null;
  status: "created" | "updated" | "unchanged" | "stale" | "rejected";
  debt?: ServerDebtRow;
  increase?: ServerIncrease;
  error?: OutboxError;
}

export interface SendDebtsResponse {
  status: number;
  results?: DebtSyncResult[];
  error?: OutboxError;
}

export type SendDebtsFn = (items: DebtSyncItem[]) => Promise<SendDebtsResponse>;

/**
 * Where a sync attempt ended up. The screen turns each into calm, specific wording, and none of them lose anything:
 *  - synced:       everything we tried is now on the server (some entries may need the person's attention: see `rejected`)
 *  - needs-signin: the sign-in expired. Nothing was touched; sign in and it resumes from the same queue
 *  - offline:      no signal or the server is busy. Nothing was touched; it will try again
 *  - blocked:      the server refused the call itself (for example, the email is not confirmed yet). Nothing was touched
 */
export type SyncOutcome =
  | { state: "nothing" }
  | { state: "synced"; sent: number; rejected: number }
  | { state: "needs-signin"; pending: number }
  | { state: "offline"; pending: number }
  | { state: "blocked"; pending: number; error?: OutboxError }
  | { state: "busy" };

export const BATCH_SIZE = 200; // the API's limit per call
const MAX_BATCHES_PER_RUN = 50; // a safety net against a loop that never ends

const isSuccess = (s: SyncResult["status"]) => s === "created" || s === "updated" || s === "unchanged";

/** Everything waiting, entries and debts together. */
const pendingTotal = async (db: PennyPlanDb) => (await db.outbox.where("status").equals("pending").count()) + (await db.debtOutbox.where("status").equals("pending").count());

async function pendingItems(db: PennyPlanDb, limit: number, holdLinked = false): Promise<OutboxItem[]> {
  // Oldest first: an entry's edits and its deletion must reach the server in the order they happened.
  const rows = await db.outbox.where("status").equals("pending").sortBy("seq");
  if (!holdLinked) return rows.slice(0, limit);
  // The debts could not be sent this time, so an entry that points at a debt waits (ALL its changes, to keep their order). Everything
  // else goes: a problem with debts must never stop ordinary entries from reaching the server.
  const waiting = new Set(rows.filter((o) => o.payload.debtId).map((o) => o.entryId));
  return rows.filter((o) => !waiting.has(o.entryId)).slice(0, limit);
}

/**
 * Records what the server said about each entry we sent. Everything happens in ONE transaction, and an item is
 * removed from the queue only here, after the server has answered for it. If this step is interrupted the items stay
 * queued and are simply sent again, which is safe because the server treats a repeat as "unchanged".
 */
async function applyResults(db: PennyPlanDb, sent: OutboxItem[], results: SyncResult[]): Promise<{ rejected: number }> {
  let rejected = 0;
  await db.transaction("rw", db.entries, db.outbox, async () => {
    for (let i = 0; i < sent.length; i++) {
      const item = sent[i];
      const result = results[i];
      if (item.seq === undefined) continue;

      if (result.status === "rejected") {
        rejected++;
        // KEEP it, with the reason, so the person can see and fix it. Never drop an entry silently.
        await db.outbox.update(item.seq, { status: "rejected", error: result.error, attempts: item.attempts + 1 });
        continue;
      }

      await db.outbox.delete(item.seq);
      // If the person has edited this entry again since, that newer change is still queued and will go next:
      // do not overwrite the screen with an older answer.
      const stillQueued = await db.outbox.where("entryId").equals(item.entryId).filter((o) => o.status === "pending").count();
      if (isSuccess(result.status)) {
        if (stillQueued === 0) await db.entries.update(item.entryId, { synced: true });
      } else if (result.status === "stale" && result.entry && stillQueued === 0) {
        // Another device made a newer edit and the server kept it: take the server's version.
        await db.entries.put(fromServer(result.entry));
      }
    }
  });
  return { rejected };
}

async function pendingDebtItems(db: PennyPlanDb, limit: number): Promise<DebtOutboxItem[]> {
  return db.debtOutbox.where("status").equals("pending").sortBy("seq").then((rows) => rows.slice(0, limit));
}

/** The debt twin of `applyResults`: the same rules, on the debt tables. */
async function applyDebtResults(db: PennyPlanDb, sent: DebtOutboxItem[], results: DebtSyncResult[]): Promise<{ rejected: number }> {
  let rejected = 0;
  await db.transaction("rw", db.debts, db.debtIncreases, db.debtOutbox, async () => {
    for (let i = 0; i < sent.length; i++) {
      const item = sent[i];
      const result = results[i];
      if (item.seq === undefined) continue;

      if (result.status === "rejected") {
        rejected++;
        await db.debtOutbox.update(item.seq, { status: "rejected", error: result.error, attempts: item.attempts + 1 }); // kept, with the reason
        continue;
      }

      await db.debtOutbox.delete(item.seq);
      const stillQueued = await db.debtOutbox.where("itemId").equals(item.itemId).filter((o) => o.status === "pending").count();
      const isIncrease = item.payload.kind === "increase";
      if (result.status === "stale") {
        // Another phone made a newer edit and the server kept it: take the server's version (unless a newer change of ours is queued).
        if (stillQueued === 0 && !isIncrease && result.debt) await db.debts.put(debtFromServer(result.debt));
        if (stillQueued === 0 && isIncrease && result.increase) await db.debtIncreases.put(increaseFromServer(result.increase));
      } else if (stillQueued === 0) {
        if (isIncrease) await db.debtIncreases.update(item.itemId, { synced: true });
        else await db.debts.update(item.itemId, { synced: true });
      }
    }
  });
  return { rejected };
}

/**
 * "stop": nothing can be sent at all (no connection, or the sign-in expired), so the entries wait too.
 * "trouble": only the debts could not be sent (the server answered with a problem, or has not got the debts route yet while a
 *            release catches up). The debts stay queued and are tried again; ordinary entries carry on.
 */
type DebtFlush = { state: "done"; sent: number; rejected: number } | { state: "stop"; outcome: SyncOutcome } | { state: "trouble" };

/**
 * Sends the debt queue FIRST. A repayment is an entry that points at a debt, so the debt must reach the server before the entries
 * that point at it. If the debts cannot be sent, nothing is lost: they stay queued, and only the entries that point at a debt wait.
 */
async function flushDebts(db: PennyPlanDb, send: SendDebtsFn): Promise<DebtFlush> {
  let sent = 0;
  let rejected = 0;
  let batchSize = BATCH_SIZE;
  for (let batch = 0; batch < MAX_BATCHES_PER_RUN; batch++) {
    const items = await pendingDebtItems(db, batchSize);
    if (items.length === 0) return { state: "done", sent, rejected };

    let response: SendDebtsResponse;
    try {
      response = await send(items.map((i) => i.payload));
    } catch {
      return { state: "stop", outcome: { state: "offline", pending: await pendingTotal(db) } };
    }
    if (response.status === 401) return { state: "stop", outcome: { state: "needs-signin", pending: await pendingTotal(db) } };
    if (response.status === 413 && items.length > 1) {
      batchSize = Math.max(1, Math.floor(items.length / 2));
      continue;
    }
    // Any other answer is a problem with the debts alone (busy, a server fault, or a route that is not there yet). Say nothing alarming:
    // the debts wait and are tried again, and the entries are not held up by them.
    if (response.status !== 200 || !response.results || response.results.length !== items.length) return { state: "trouble" };

    const applied = await applyDebtResults(db, items, response.results);
    sent += items.length;
    rejected += applied.rejected;
  }
  return { state: "done", sent, rejected };
}

async function run(db: PennyPlanDb, send: SendFn, sendDebts?: SendDebtsFn): Promise<SyncOutcome> {
  let sent = 0;
  let rejected = 0;
  let batchSize = BATCH_SIZE;
  let holdLinked = false;

  if (sendDebts) {
    const debts = await flushDebts(db, sendDebts);
    if (debts.state === "stop") return debts.outcome;
    if (debts.state === "trouble") holdLinked = true;
    else {
      sent += debts.sent;
      rejected += debts.rejected;
    }
  }

  for (let batch = 0; batch < MAX_BATCHES_PER_RUN; batch++) {
    const items = await pendingItems(db, batchSize, holdLinked);
    if (items.length === 0) return sent === 0 && rejected === 0 ? { state: "nothing" } : { state: "synced", sent, rejected };

    let response: SendResponse;
    try {
      response = await send(items.map((i) => i.payload));
    } catch {
      // The request never completed: no signal, or the connection dropped. Nothing was changed on our side.
      return { state: "offline", pending: await pendingTotal(db) };
    }
    const pending = () => pendingTotal(db);

    if (response.status === 401) return { state: "needs-signin", pending: await pending() };

    if (response.status === 413 && items.length > 1) {
      batchSize = Math.max(1, Math.floor(items.length / 2)); // too big at once: halve it and try again
      continue;
    }
    if (response.status === 408 || response.status === 429 || response.status >= 500) return { state: "offline", pending: await pending() };

    if (response.status !== 200 || !response.results) {
      // The call itself was refused (for example 403 until the email is confirmed). Not the entries' fault: keep all.
      return { state: "blocked", pending: await pending(), error: response.error };
    }
    // The contract is one result per entry, in order. If that is not what we got, trust none of it.
    if (response.results.length !== items.length) return { state: "offline", pending: await pending() };

    const applied = await applyResults(db, items, response.results);
    sent += items.length;
    rejected += applied.rejected;
  }
  return { state: "synced", sent, rejected };
}

const inFlight = new WeakMap<PennyPlanDb, Promise<SyncOutcome>>();

/**
 * Sends the queue to the server. Safe to call as often as you like: if a sync is already running, callers share it,
 * and in a browser a lock stops two tabs sending at the same moment.
 */
export function syncOutbox(db: PennyPlanDb, send: SendFn, sendDebts?: SendDebtsFn): Promise<SyncOutcome> {
  const existing = inFlight.get(db);
  if (existing) return existing;

  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  const attempt = locks
    ? locks.request("pennyplan-sync", { ifAvailable: true }, async (lock) => (lock ? run(db, send, sendDebts) : ({ state: "busy" } as SyncOutcome)))
    : run(db, send, sendDebts);

  const promise = Promise.resolve(attempt).finally(() => inFlight.delete(db));
  inFlight.set(db, promise);
  return promise;
}
