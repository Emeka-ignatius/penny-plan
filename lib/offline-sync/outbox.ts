import { businessProblems, isDrawTwin, TYPE_FOR_KIND } from "@/lib/business/business-fields";
import { DEBT_REPAYMENT_CATEGORY_ID } from "@/lib/debts/constants";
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
  /** The debt this entry repays. A linked expense always gets the debt repayment category, as on the server. */
  debtId?: string | null;
  /** Makes it a business entry. The kind decides the type; a COST needs a category. A business entry has no personal category and no debt. */
  businessKind?: LocalEntry["businessKind"];
  businessCategory?: LocalEntry["businessCategory"];
  source?: LocalEntry["source"];
  confidence?: number | null;
}

export class EntryInputError extends Error {}

export const newId = () => globalThis.crypto.randomUUID();
export const nowIso = () => new Date().toISOString();

/** A clock that never goes backwards for one entry, so a later edit always has a later time. */
export const nextTime = (previous?: string) => {
  const t = Math.max(Date.now(), previous ? Date.parse(previous) + 1 : 0);
  return new Date(t).toISOString();
};

function assertValid(e: { amountKobo: number; type: string }) {
  if (!Number.isInteger(e.amountKobo) || e.amountKobo <= 0 || e.amountKobo > MAX_AMOUNT_KOBO) {
    throw new EntryInputError("The amount must be a whole number of kobo, more than zero.");
  }
  if (e.type !== "EXPENSE" && e.type !== "INCOME") throw new EntryInputError("The type must be EXPENSE or INCOME.");
}

/** The same rules the server applies to a business entry, so one it would refuse never reaches the queue. */
function assertBusinessValid(e: { type: "EXPENSE" | "INCOME"; businessKind?: LocalEntry["businessKind"]; businessCategory?: LocalEntry["businessCategory"] }) {
  const problems = businessProblems(e);
  if (problems.length > 0) throw new EntryInputError(problems[0]);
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
  debtId: e.debtId ?? null,
  // Always sent, null for a personal entry: the server replaces the whole entry, so leaving them out would turn a business entry personal.
  businessKind: e.businessKind ?? null,
  businessCategory: e.businessCategory ?? null,
  source: e.source,
  confidence: e.confidence,
  clientUpdatedAt: e.clientUpdatedAt,
  deleted: e.deleted,
});

/** Saves an entry on the device AND queues it for the server, in one all-or-nothing step. Works with no signal. */
export async function createEntry(db: PennyPlanDb, input: NewEntry): Promise<LocalEntry> {
  assertValid(input);
  const businessKind = input.businessKind ?? null;
  const businessCategory = businessKind === "COST" ? (input.businessCategory ?? null) : null;
  if (input.businessKind || input.businessCategory) assertBusinessValid({ type: input.type, businessKind, businessCategory: input.businessCategory });
  // A business entry has no personal category and no debt, as on the server.
  const debtId = businessKind ? null : (input.debtId ?? null);
  const entry: LocalEntry = {
    id: newId(),
    type: input.type,
    amountKobo: input.amountKobo,
    categoryId: businessKind ? null : debtId && input.type === "EXPENSE" ? DEBT_REPAYMENT_CATEGORY_ID : (input.categoryId ?? null),
    accountId: input.accountId ?? null,
    occurredAt: input.occurredAt ?? nowIso(),
    note: input.note?.trim() || null,
    counterparty: input.counterparty?.trim() || null,
    debtId,
    businessKind,
    businessCategory,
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

export type EntryChanges = Partial<Pick<NewEntry, "type" | "amountKobo" | "occurredAt" | "categoryId" | "accountId" | "note" | "counterparty" | "debtId" | "businessKind" | "businessCategory">>;

export async function editEntry(db: PennyPlanDb, id: string, changes: EntryChanges): Promise<LocalEntry> {
  return db.transaction("rw", db.entries, db.outbox, async () => {
    const existing = await db.entries.get(id);
    if (!existing || existing.deleted) throw new EntryInputError("That entry no longer exists.");
    // The personal side of a business withdrawal is the business's to change: edit the withdrawal and it follows.
    if (isDrawTwin(existing)) throw new EntryInputError("This entry follows a withdrawal from your business. Change the withdrawal instead.");
    const next: LocalEntry = {
      ...existing,
      // Same as the server: a new kind alone brings its type; null moves the entry back to personal and keeps the type it has.
      ...(changes.businessKind && changes.type === undefined && { type: TYPE_FOR_KIND[changes.businessKind] }),
      ...(changes.type !== undefined && { type: changes.type }),
      ...(changes.amountKobo !== undefined && { amountKobo: changes.amountKobo }),
      ...(changes.occurredAt !== undefined && { occurredAt: changes.occurredAt }),
      ...(changes.categoryId !== undefined && { categoryId: changes.categoryId }),
      ...(changes.accountId !== undefined && { accountId: changes.accountId }),
      ...(changes.note !== undefined && { note: changes.note?.trim() || null }),
      ...(changes.counterparty !== undefined && { counterparty: changes.counterparty?.trim() || null }),
      ...(changes.debtId !== undefined && { debtId: changes.debtId }),
      ...(changes.businessKind !== undefined && { businessKind: changes.businessKind }),
      ...(changes.businessCategory !== undefined && { businessCategory: changes.businessCategory }),
      clientUpdatedAt: nextTime(existing.clientUpdatedAt),
      synced: false,
    };
    // Only a COST keeps a category, as on the server (changing the kind away from COST clears it).
    if (next.businessKind !== "COST") next.businessCategory = null;
    if (next.businessKind) {
      assertBusinessValid(next);
      next.categoryId = null;
      next.debtId = null;
    }
    // Same rule as the server: while an entry repays a debt it keeps the debt repayment category, whatever was asked for.
    if (next.debtId && next.type === "EXPENSE") next.categoryId = DEBT_REPAYMENT_CATEGORY_ID;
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
    if (isDrawTwin(existing)) throw new EntryInputError("This entry follows a withdrawal from your business. Delete the withdrawal instead.");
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

export const queued = (e: LocalEntry): OutboxItem => ({ entryId: e.id, payload: toPayload(e), createdAt: nowIso(), status: "pending", attempts: 0 });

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
  debtId: s.debtId ?? null,
  businessKind: s.businessKind ?? null,
  businessCategory: s.businessCategory ?? null,
  source: (s.source === "IMPORT" ? "MANUAL" : s.source) as LocalEntry["source"],
  confidence: s.confidence,
  clientUpdatedAt: new Date(s.clientUpdatedAt).toISOString(),
  deleted: s.deletedAt !== null,
  synced: true,
});

// ------------------------------------------------------------------------------ reading

/**
 * Which entries a screen is about. Every personal screen (Home, Activity, Insights, budgets, debts) asks for "personal" and so never
 * sees business money; the business screens ask for "business"; "all" is only for work on the diary itself (what the phone holds,
 * which day it reaches back to). A row with no `businessKind` is personal, including every row saved before Business mode.
 */
export type EntryScope = "personal" | "business" | "all";

export const inScope = (e: Pick<LocalEntry, "businessKind">, scope: EntryScope) => scope === "all" || (scope === "business") === Boolean(e.businessKind);

/** The newest entries first, skipping deleted ones. The default is "personal", so a screen that forgets to choose still shows no business money; app code states it anyway (`scope.test.ts` fails if it does not). */
export async function recentEntries(db: PennyPlanDb, limit = 50, scope: EntryScope = "personal"): Promise<LocalEntry[]> {
  // Reading only as many rows as needed: the filter runs before the limit.
  return db.entries.orderBy("occurredAt").reverse().filter((e) => !e.deleted && inScope(e, scope)).limit(limit).toArray();
}

export interface OutboxCounts {
  pending: number;
  rejected: number;
}

/** What is waiting to send, entries and debts together: to the person it is one pile of unsent work. */
export async function outboxCounts(db: PennyPlanDb): Promise<OutboxCounts> {
  const [pending, rejected, debtPending, debtRejected] = await Promise.all([
    db.outbox.where("status").equals("pending").count(),
    db.outbox.where("status").equals("rejected").count(),
    db.debtOutbox.where("status").equals("pending").count(),
    db.debtOutbox.where("status").equals("rejected").count(),
  ]);
  return { pending: pending + debtPending, rejected: rejected + debtRejected };
}

/** True while anything has not reached the server. Signing out or switching account must never discard this silently. */
export async function unsyncedCount(db: PennyPlanDb): Promise<number> {
  return (await db.outbox.count()) + (await db.debtOutbox.count());
}

export async function hasUnsynced(db: PennyPlanDb): Promise<boolean> {
  return (await unsyncedCount(db)) > 0;
}

export async function rejectedItems(db: PennyPlanDb): Promise<OutboxItem[]> {
  return db.outbox.where("status").equals("rejected").toArray();
}
