import Dexie, { type EntityTable } from "dexie";
import type { components } from "@/lib/api/schema";

/** The entry as the API's sync endpoint wants it. Generated from the API contract, never hand-written. */
export type SyncPayload = components["schemas"]["SyncEntryRequest"];
export type ServerEntry = components["schemas"]["EntryResponse"];

export type EntrySource = "MANUAL" | "WHATSAPP" | "VOICE" | "ALERT" | "RECEIPT";

/** What the app shows. Saved on the device first, so it works with no signal. */
export interface LocalEntry {
  id: string;
  type: "EXPENSE" | "INCOME";
  amountKobo: number;
  categoryId: string | null;
  accountId: string | null;
  occurredAt: string;
  note: string | null;
  counterparty: string | null;
  source: EntrySource;
  confidence: number | null;
  /** when this device last edited it: drives last-write-wins on the server */
  clientUpdatedAt: string;
  deleted: boolean;
  /** false while a change to this entry is still waiting in the outbox */
  synced: boolean;
}

export interface OutboxError {
  code: string;
  message: string;
  details?: unknown;
}

/**
 * One change waiting to reach the server. An item is removed ONLY after the server has said it has it. A
 * "rejected" item stays, with its error, so the person can see and fix it; it is never dropped silently.
 */
export interface OutboxItem {
  seq?: number;
  entryId: string;
  payload: SyncPayload;
  createdAt: string;
  status: "pending" | "rejected";
  attempts: number;
  error?: OutboxError;
}

export interface MetaRow {
  key: string;
  value: string;
}

export class PennyPlanDb extends Dexie {
  entries!: EntityTable<LocalEntry, "id">;
  outbox!: EntityTable<OutboxItem, "seq">;
  meta!: EntityTable<MetaRow, "key">;

  constructor(name = "pennyplan") {
    super(name);
    // The stored format is versioned: change it only with a migration that carries every existing row forward.
    this.version(1).stores({
      // (IndexedDB cannot index booleans, so deleted/synced are filtered in memory)
      entries: "id, occurredAt",
      outbox: "++seq, entryId, status",
      meta: "key",
    });
  }
}

let shared: PennyPlanDb | null = null;
/** The one database the app uses in the browser. Tests make their own. */
export function getDb(): PennyPlanDb {
  if (!shared) shared = new PennyPlanDb();
  return shared;
}
