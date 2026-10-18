import type { LocalEntry, OutboxItem, PennyPlanDb, ServerEntry, SyncPayload } from "./db";

/** The API's limits, checked here too so a bad entry is caught before it ever reaches the queue. */
export const MAX_AMOUNT_KOBO = 2_000_000_000;

export interface NewEntry {
  type: "EXPENSE" | "INCOME";
  amountKobo: number;
  occurredAt?: string;
  categoryId?: string | null;
  accountId?: string | null;
  note?: string | null;
  counterparty?: string | null;
  source?: LocalEntry["source"];
  confidence?: number | null;
}

export class EntryInputError extends Error {}

const newId = () => globalThis.crypto.randomUUID();
const nowIso = () => new Date().toISOString();

/** A clock that never goes backwards for one entry, so a later edit always has a later time. */
const nextTime = (previous?: string) => {
  const t = Math.max(Date.now(), previous ? Date.parse(previous) + 1 : 0);
  return new Date(t).toISOString();
};

function assertValid(e: { amountKobo: number; type: string }) {
  if (!Number.isInteger(e.amountKobo) || e.amountKobo <= 0 || e.amountKobo > MAX_AMOUNT_KOBO) {
    throw new EntryInputError("The amount must be a whole number of kobo, more than zero.");
  }
  if (e.type !== "EXPENSE" && e.type !== "INCOME") throw new EntryInputError("The type must be EXPENSE or INCOME.");
}

const toPayload = (e: LocalEntry): SyncPayload => ({
  id: e.id,
  type: e.type,
  amountKobo: e.amountKobo,
  occurredAt: e.occurredAt,
  categoryId: e.categoryId,
  accountId: e.accountId,
  note: e.note,
  counterparty: e.counterparty,
  source: e.source,
  confidence: e.confidence,
  clientUpdatedAt: e.clientUpdatedAt,
  deleted: e.deleted,
});

/** Saves an entry on the device AND queues it for the server, in one all-or-nothing step. Works with no signal. */
export async function createEntry(db: PennyPlanDb, input: NewEntry): Promise<LocalEntry> {
  assertValid(input);
  const entry: LocalEntry = {
    id: newId(),
    type: input.type,
    amountKobo: input.amountKobo,
    categoryId: input.categoryId ?? null,
    accountId: input.accountId ?? null,
    occurredAt: input.occurredAt ?? nowIso(),
    note: input.note?.trim() || null,
    counterparty: input.counterparty?.trim() || null,
    source: input.source ?? "MANUAL",
    confidence: input.confidence ?? null,
    clientUpdatedAt: nowIso(),
    deleted: false,
    synced: false,
  };
  await db.transaction("rw", db.entries, db.outbox, async () => {
    await db.entries.add(entry);
    await db.outbox.add(queued(entry));
  });
  return entry;
}

export type EntryChanges = Partial<Pick<NewEntry, "type" | "amountKobo" | "occurredAt" | "categoryId" | "accountId" | "note" | "counterparty">>;

export async function editEntry(db: PennyPlanDb, id: string, changes: EntryChanges): Promise<LocalEntry> {
  return db.transaction("rw", db.entries, db.outbox, async () => {
    const existing = await db.entries.get(id);
    if (!existing || existing.deleted) throw new EntryInputError("That entry no longer exists.");
    const next: LocalEntry = {
      ...existing,
      ...(changes.type !== undefined && { type: changes.type }),
      ...(changes.amountKobo !== undefined && { amountKobo: changes.amountKobo }),
      ...(changes.occurredAt !== undefined && { occurredAt: changes.occurredAt }),
      ...(changes.categoryId !== undefined && { categoryId: changes.categoryId }),
      ...(changes.accountId !== undefined && { accountId: changes.accountId }),
      ...(changes.note !== undefined && { note: changes.note?.trim() || null }),
      ...(changes.counterparty !== undefined && { counterparty: changes.counterparty?.trim() || null }),
      clientUpdatedAt: nextTime(existing.clientUpdatedAt),
      synced: false,
    };
    assertValid(next);
    await db.entries.put(next);
    await dropRejected(db, id); // the corrected version replaces the one the server refused
    await db.outbox.add(queued(next));
    return next;
  });
}

/** A deletion is just another change: the entry is marked deleted and a tombstone is queued for the server. */
export async function removeEntry(db: PennyPlanDb, id: string): Promise<void> {
  await db.transaction("rw", db.entries, db.outbox, async () => {
    const existing = await db.entries.get(id);
    if (!existing || existing.deleted) return; // deleting twice is fine
    const next: LocalEntry = { ...existing, deleted: true, synced: false, clientUpdatedAt: nextTime(existing.clientUpdatedAt) };
    await db.entries.put(next);
    await dropRejected(db, id);
    await db.outbox.add(queued(next));
  });
}

/** Brings back an entry that was just deleted (the Undo after a delete). Queued like any other change. */
export async function restoreEntry(db: PennyPlanDb, id: string): Promise<void> {
  await db.transaction("rw", db.entries, db.outbox, async () => {
    const existing = await db.entries.get(id);
    if (!existing || !existing.deleted) return;
    const next: LocalEntry = { ...existing, deleted: false, synced: false, clientUpdatedAt: nextTime(existing.clientUpdatedAt) };
    await db.entries.put(next);
    await db.outbox.add(queued(next));
  });
}

/** Removes the refused versions of an entry once the person has changed or deleted it. */
const dropRejected = (db: PennyPlanDb, entryId: string) => db.outbox.where("entryId").equals(entryId).filter((o) => o.status === "rejected").delete();

const queued = (e: LocalEntry): OutboxItem => ({ entryId: e.id, payload: toPayload(e), createdAt: nowIso(), status: "pending", attempts: 0 });

/** Turns the server's version of an entry into the local shape. */
export const fromServer = (s: ServerEntry): LocalEntry => ({
  id: s.id,
  type: s.type as LocalEntry["type"],
  amountKobo: s.amountKobo,
  categoryId: s.categoryId,
  accountId: s.accountId,
  occurredAt: new Date(s.occurredAt).toISOString(),
  note: s.note,
  counterparty: s.counterparty,
  source: (s.source === "IMPORT" ? "MANUAL" : s.source) as LocalEntry["source"],
  confidence: s.confidence,
  clientUpdatedAt: new Date(s.clientUpdatedAt).toISOString(),
  deleted: s.deletedAt !== null,
  synced: true,
});

// ------------------------------------------------------------------------------ reading

export async function recentEntries(db: PennyPlanDb, limit = 50): Promise<LocalEntry[]> {
  // Newest first, skipping deleted entries, reading only as many rows as needed.
  return db.entries.orderBy("occurredAt").reverse().filter((e) => !e.deleted).limit(limit).toArray();
}

export interface OutboxCounts {
  pending: number;
  rejected: number;
}

export async function outboxCounts(db: PennyPlanDb): Promise<OutboxCounts> {
  const [pending, rejected] = await Promise.all([db.outbox.where("status").equals("pending").count(), db.outbox.where("status").equals("rejected").count()]);
  return { pending, rejected };
}

/** True while anything has not reached the server. Signing out or switching account must never discard this silently. */
export async function hasUnsynced(db: PennyPlanDb): Promise<boolean> {
  return (await db.outbox.count()) > 0;
}

export async function rejectedItems(db: PennyPlanDb): Promise<OutboxItem[]> {
  return db.outbox.where("status").equals("rejected").toArray();
}
