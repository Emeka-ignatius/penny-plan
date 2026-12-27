import Dexie, { type EntityTable } from "dexie";
import type { components } from "@/lib/api/schema";
import type { BusinessCategory, BusinessKind } from "@/lib/business/business-fields";

/** The entry as the API's sync endpoint wants it. Generated from the API contract, never hand-written. */
export type SyncPayload = components["schemas"]["SyncEntryRequest"];
export type ServerEntry = components["schemas"]["EntryResponse"];

/** What the API's debt sync wants: a debt, or a "borrowed more" row. Generated from the contract, never hand-written. */
export type DebtSyncItem = components["schemas"]["SyncDebtItemRequest"] | components["schemas"]["SyncIncreaseItemRequest"];
export type ServerDebt = components["schemas"]["DebtViewResponse"];
export type ServerDebtRow = components["schemas"]["DebtResponse"];
export type ServerIncrease = components["schemas"]["DebtIncreaseResponse"];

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
  /** The debt this entry repays, or null. Rows saved before debts existed have none. A linked expense always has the debt repayment category. */
  debtId?: string | null;
  /**
   * Set only on a business entry (Business mode). The kind decides money in or out; a business COST also has a category. A business
   * entry has no personal category and no debt. Rows saved before Business mode have neither field, and show as personal.
   */
  businessKind?: BusinessKind | null;
  businessCategory?: BusinessCategory | null;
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

/** A debt the person owes, as saved on this phone (docs/v2/SPEC_DEBTS.md). Only what was typed is stored: what is left is worked out. */
export interface LocalDebt {
  id: string;
  direction: "I_OWE" | "OWED_TO_ME";
  personName: string;
  initialKobo: number;
  /** a calendar day, "2026-12-01" */
  dueOn: string | null;
  note: string | null;
  /** set only when the person closed the debt without paying it all */
  forgivenAt: string | null;
  /** when the "cleared" moment was shown, so no device shows it twice */
  celebratedAt: string | null;
  clientUpdatedAt: string;
  deleted: boolean;
  /** false while a change to this debt is still waiting in the debt outbox */
  synced: boolean;
}

/** "Borrowed more". Append-only, so two phones adding at once both count. */
export interface LocalIncrease {
  id: string;
  debtId: string;
  amountKobo: number;
  /** a calendar day */
  addedOn: string;
  note: string | null;
  clientUpdatedAt: string;
  deleted: boolean;
  synced: boolean;
}

/** One debt change waiting to reach the server. Same rules as the entry outbox: it leaves only when the server has it, and a refused one stays. */
export interface DebtOutboxItem {
  seq?: number;
  /** the id of the debt or increase this change is about */
  itemId: string;
  payload: DebtSyncItem;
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
  debts!: EntityTable<LocalDebt, "id">;
  debtIncreases!: EntityTable<LocalIncrease, "id">;
  debtOutbox!: EntityTable<DebtOutboxItem, "seq">;

  constructor(name = "pennyplan") {
    super(name);
    // The stored format is versioned: change it only with a migration that carries every existing row forward.
    this.version(1).stores({
      // (IndexedDB cannot index booleans, so deleted/synced are filtered in memory)
      entries: "id, occurredAt",
      outbox: "++seq, entryId, status",
      meta: "key",
    });
    // Version 2 (debts) only ADDS: three new tables and an index on entries. Every row from version 1 is carried forward untouched,
    // including entries and outbox items that have not reached the server yet.
    this.version(2).stores({
      entries: "id, occurredAt, debtId",
      debts: "id",
      debtIncreases: "id, debtId",
      debtOutbox: "++seq, itemId, status",
    });
    // Version 3 (Business mode) only ADDS an index on entries, so personal and business entries can be told apart without reading every row.
    // The two new fields on an entry need no migration (IndexedDB stores whatever an object has); every row from version 2 is carried
    // forward untouched, and a row with no businessKind is a personal entry.
    this.version(3).stores({
      entries: "id, occurredAt, debtId, businessKind",
    });
  }
}

let shared: PennyPlanDb | null = null;
/** The one database the app uses in the browser. Tests make their own. */
export function getDb(): PennyPlanDb {
  if (!shared) shared = new PennyPlanDb();
  return shared;
}
