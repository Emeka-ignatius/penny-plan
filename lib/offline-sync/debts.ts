import { computeDebt, type DebtFigures } from "@/lib/debts/debt-math";
import type { DebtOutboxItem, DebtSyncItem, LocalDebt, LocalEntry, LocalIncrease, PennyPlanDb } from "./db";
import { createEntry, MAX_AMOUNT_KOBO, newId, nextTime, nowIso, queued } from "./outbox";

/**
 * Debts on this phone (docs/v2/SPEC_DEBTS.md). Same promise as entries: every change is saved here FIRST, in one all-or-nothing
 * step, and queued for the server, so it all works with no signal. What is left of a debt is never stored: it is worked out from the
 * debt, its "borrowed more" rows and the entries that repay it (`lib/debts/debt-math.ts`).
 *
 * A repayment is an ordinary entry that carries the debt's id, so undo, edit and delete are the ordinary entry operations.
 */
export const MAX_DEBTS = 200;

/** What went wrong, as a code the screen turns into its own words (screen text always comes from the copy files). */
export type DebtProblem = "name" | "amount" | "date" | "tooMany" | "tooBig" | "gone";

export class DebtInputError extends Error {
  constructor(
    message: string,
    readonly problem: DebtProblem = "amount",
  ) {
    super(message);
  }
}

/** Today as the person sees it, "2026-11-05". A plain day, so a time zone can never move it. */
export const localDay = (at: Date = new Date()): string => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`;

const cleanName = (value: string): string => {
  const name = value.trim();
  if (name.length < 2 || name.length > 40) throw new DebtInputError("The name must be 2 to 40 characters.", "name");
  return name;
};
const assertAmount = (kobo: number) => {
  if (!Number.isInteger(kobo) || kobo <= 0 || kobo > MAX_AMOUNT_KOBO) throw new DebtInputError("The amount must be a whole number of kobo, more than zero.", "amount");
};
const assertDay = (day: string) => {
  const d = new Date(`${day}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(d.getTime()) || !d.toISOString().startsWith(day)) throw new DebtInputError("The date must be a real day like 2026-12-01.", "date");
};
const cleanNote = (value?: string | null) => value?.trim() || null;

// ------------------------------------------------------------------------------ what goes to the server

const debtPayload = (d: LocalDebt): DebtSyncItem => ({
  kind: "debt",
  id: d.id,
  direction: d.direction,
  personName: d.personName,
  initialKobo: d.initialKobo,
  dueOn: d.dueOn,
  note: d.note,
  forgivenAt: d.forgivenAt,
  celebratedAt: d.celebratedAt,
  clientUpdatedAt: d.clientUpdatedAt,
  deleted: d.deleted,
});

const increasePayload = (i: LocalIncrease): DebtSyncItem => ({
  kind: "increase",
  id: i.id,
  debtId: i.debtId,
  amountKobo: i.amountKobo,
  addedOn: i.addedOn,
  note: i.note,
  clientUpdatedAt: i.clientUpdatedAt,
  deleted: i.deleted,
});

const queuedDebt = (d: LocalDebt): DebtOutboxItem => ({ itemId: d.id, payload: debtPayload(d), createdAt: nowIso(), status: "pending", attempts: 0 });
const queuedIncrease = (i: LocalIncrease): DebtOutboxItem => ({ itemId: i.id, payload: increasePayload(i), createdAt: nowIso(), status: "pending", attempts: 0 });

/** Removes the refused versions of an item once the person has changed it again (the corrected version replaces them). */
const dropRejected = (db: PennyPlanDb, itemId: string) => db.debtOutbox.where("itemId").equals(itemId).filter((o) => o.status === "rejected").delete();

const DEBT_TABLES = ["debts", "debtIncreases", "debtOutbox"] as const;

async function totalFor(db: PennyPlanDb, debt: LocalDebt): Promise<number> {
  const more = await db.debtIncreases.where("debtId").equals(debt.id).filter((i) => !i.deleted).toArray();
  return debt.initialKobo + more.reduce((sum, i) => sum + i.amountKobo, 0);
}

const live = async (db: PennyPlanDb, id: string): Promise<LocalDebt> => {
  const debt = await db.debts.get(id);
  if (!debt || debt.deleted) throw new DebtInputError("That debt no longer exists.", "gone");
  return debt;
};

// ------------------------------------------------------------------------------ changing debts

export interface NewDebt {
  personName: string;
  initialKobo: number;
  dueOn?: string | null;
  note?: string | null;
  direction?: LocalDebt["direction"];
}

export async function createDebt(db: PennyPlanDb, input: NewDebt): Promise<LocalDebt> {
  assertAmount(input.initialKobo);
  if (input.dueOn) assertDay(input.dueOn);
  const debt: LocalDebt = {
    id: newId(),
    direction: input.direction ?? "I_OWE",
    personName: cleanName(input.personName),
    initialKobo: input.initialKobo,
    dueOn: input.dueOn || null,
    note: cleanNote(input.note),
    forgivenAt: null,
    celebratedAt: null,
    clientUpdatedAt: nowIso(),
    deleted: false,
    synced: false,
  };
  await db.transaction("rw", db.debts, db.debtOutbox, async () => {
    if ((await db.debts.filter((d) => !d.deleted).count()) >= MAX_DEBTS) throw new DebtInputError("You can keep up to 200 debts. Clear or delete one to add another.", "tooMany");
    await db.debts.add(debt);
    await db.debtOutbox.add(queuedDebt(debt));
  });
  return debt;
}

export type DebtChanges = Partial<Pick<NewDebt, "personName" | "initialKobo" | "dueOn" | "note">>;

async function saveDebt(db: PennyPlanDb, id: string, change: (d: LocalDebt) => Promise<Partial<LocalDebt>> | Partial<LocalDebt>): Promise<LocalDebt> {
  return db.transaction("rw", [...DEBT_TABLES].map((t) => db[t]), async () => {
    const existing = await live(db, id);
    const next: LocalDebt = { ...existing, ...(await change(existing)), clientUpdatedAt: nextTime(existing.clientUpdatedAt), synced: false };
    await db.debts.put(next);
    await dropRejected(db, id);
    await db.debtOutbox.add(queuedDebt(next));
    return next;
  });
}

export const editDebt = (db: PennyPlanDb, id: string, changes: DebtChanges) =>
  saveDebt(db, id, async (d) => {
    const patch: Partial<LocalDebt> = {};
    if (changes.personName !== undefined) patch.personName = cleanName(changes.personName);
    if (changes.dueOn !== undefined) {
      if (changes.dueOn) assertDay(changes.dueOn);
      patch.dueOn = changes.dueOn || null;
    }
    if (changes.note !== undefined) patch.note = cleanNote(changes.note);
    if (changes.initialKobo !== undefined) {
      assertAmount(changes.initialKobo);
      const total = (await totalFor(db, d)) - d.initialKobo + changes.initialKobo;
      if (total > MAX_AMOUNT_KOBO) throw new DebtInputError("That is more than PennyPlan can keep for one debt.", "tooBig");
      patch.initialKobo = changes.initialKobo;
    }
    return patch;
  });

/** Closes the debt without paying it all. It is never counted as paid. */
export const forgiveDebt = (db: PennyPlanDb, id: string) => saveDebt(db, id, () => ({ forgivenAt: nowIso() }));
export const reopenDebt = (db: PennyPlanDb, id: string) => saveDebt(db, id, () => ({ forgivenAt: null }));
/** The "cleared" moment was shown. Saved so no other phone shows it again. */
export const markCelebrated = (db: PennyPlanDb, id: string) => saveDebt(db, id, () => ({ celebratedAt: nowIso() }));

/**
 * Deletes a debt. By default its repayments stay in the diary as ordinary spending and only the link goes (the server does the same).
 * With `removePayments` they are deleted too, in the same all-or-nothing step.
 */
export async function deleteDebt(db: PennyPlanDb, id: string, options: { removePayments?: boolean } = {}): Promise<void> {
  await db.transaction("rw", db.debts, db.debtIncreases, db.debtOutbox, db.entries, db.outbox, async () => {
    const existing = await db.debts.get(id);
    if (!existing || existing.deleted) return; // deleting twice is fine
    const next: LocalDebt = { ...existing, deleted: true, synced: false, clientUpdatedAt: nextTime(existing.clientUpdatedAt) };
    await db.debts.put(next);
    await dropRejected(db, id);
    await db.debtOutbox.add(queuedDebt(next));

    const repayments = await db.entries.where("debtId").equals(id).toArray();
    for (const e of repayments) {
      if (options.removePayments && !e.deleted) {
        const gone: LocalEntry = { ...e, deleted: true, synced: false, clientUpdatedAt: nextTime(e.clientUpdatedAt) };
        await db.entries.put(gone);
        await db.outbox.add(queued(gone));
      } else {
        // The server clears the link when it gets the deleted debt, so only the phone's copy changes: nothing to send.
        await db.entries.put({ ...e, debtId: null });
      }
    }
  });
}

// ------------------------------------------------------------------------------ borrowed more

export interface NewIncrease {
  amountKobo: number;
  addedOn?: string;
  note?: string | null;
}

export async function addIncrease(db: PennyPlanDb, debtId: string, input: NewIncrease): Promise<LocalIncrease> {
  assertAmount(input.amountKobo);
  if (input.addedOn) assertDay(input.addedOn);
  return db.transaction("rw", [...DEBT_TABLES].map((t) => db[t]), async () => {
    const debt = await live(db, debtId);
    if ((await totalFor(db, debt)) + input.amountKobo > MAX_AMOUNT_KOBO) throw new DebtInputError("That is more than PennyPlan can keep for one debt.", "tooBig");
    const increase: LocalIncrease = {
      id: newId(),
      debtId,
      amountKobo: input.amountKobo,
      addedOn: input.addedOn ?? localDay(),
      note: cleanNote(input.note),
      clientUpdatedAt: nowIso(),
      deleted: false,
      synced: false,
    };
    await db.debtIncreases.add(increase);
    await db.debtOutbox.add(queuedIncrease(increase));
    return increase;
  });
}

async function setIncreaseDeleted(db: PennyPlanDb, id: string, deleted: boolean): Promise<void> {
  await db.transaction("rw", db.debts, db.debtIncreases, db.debtOutbox, async () => {
    const existing = await db.debtIncreases.get(id);
    if (!existing || existing.deleted === deleted) return;
    if (!deleted) {
      const debt = await live(db, existing.debtId);
      if ((await totalFor(db, debt)) + existing.amountKobo > MAX_AMOUNT_KOBO) throw new DebtInputError("That is more than PennyPlan can keep for one debt.", "tooBig");
    }
    const next: LocalIncrease = { ...existing, deleted, synced: false, clientUpdatedAt: nextTime(existing.clientUpdatedAt) };
    await db.debtIncreases.put(next);
    await dropRejected(db, id);
    await db.debtOutbox.add(queuedIncrease(next));
  });
}

/** Undo for "borrowed more". Queued like any other change. */
export const undoIncrease = (db: PennyPlanDb, id: string) => setIncreaseDeleted(db, id, true);
export const restoreIncrease = (db: PennyPlanDb, id: string) => setIncreaseDeleted(db, id, false);

// ------------------------------------------------------------------------------ repayments

export interface NewRepayment {
  amountKobo: number;
  occurredAt?: string;
  accountId?: string | null;
  note?: string | null;
}

/**
 * Records a repayment: ONE ordinary entry that carries the debt's id (the money leaves the person's pocket, so safe-to-spend
 * drops too). Undo, edit and delete are the ordinary entry operations. Asking first when it is more than what is left is the
 * screen's job (`overpaidBy`); a payment the person really made is never refused.
 */
export async function recordRepayment(db: PennyPlanDb, debtId: string, input: NewRepayment): Promise<LocalEntry> {
  const debt = await live(db, debtId);
  return createEntry(db, {
    type: debt.direction === "I_OWE" ? "EXPENSE" : "INCOME",
    amountKobo: input.amountKobo,
    occurredAt: input.occurredAt,
    accountId: input.accountId,
    note: input.note,
    counterparty: debt.personName,
    debtId,
  });
}

/** How much a payment is more than what is left (0 when it fits). Used to ask before saving, never to refuse. */
export const overpaidBy = (remainingKobo: number, amountKobo: number): number => Math.max(0, amountKobo - remainingKobo);

// ------------------------------------------------------------------------------ reading

/** A debt with its "borrowed more" rows and everything worked out from them. */
export interface DebtView {
  debt: LocalDebt;
  increases: LocalIncrease[];
  figures: DebtFigures;
}

export async function listDebts(db: PennyPlanDb): Promise<DebtView[]> {
  const debts = (await db.debts.toArray()).filter((d) => !d.deleted);
  if (debts.length === 0) return [];
  const ids = debts.map((d) => d.id);
  const [increases, repayments] = await Promise.all([
    db.debtIncreases.where("debtId").anyOf(ids).filter((i) => !i.deleted).toArray(),
    db.entries.where("debtId").anyOf(ids).filter((e) => !e.deleted).toArray(),
  ]);
  return debts.map((debt) => {
    const own = increases.filter((i) => i.debtId === debt.id).sort((a, b) => a.addedOn.localeCompare(b.addedOn));
    const paid = repayments.filter((e) => e.debtId === debt.id).map((e) => ({ amountKobo: e.amountKobo, occurredAt: new Date(e.occurredAt) }));
    return { debt, increases: own, figures: computeDebt({ initialKobo: debt.initialKobo, forgivenAt: debt.forgivenAt ? new Date(debt.forgivenAt) : null }, own.map((i) => i.amountKobo), paid) };
  });
}

/** Open debts the way the page lists them: earliest due date first (no date last), then the smallest amount left, then by name. */
export function sortOpenDebts(views: DebtView[]): DebtView[] {
  const due = (v: DebtView) => v.debt.dueOn ?? "9999-12-31";
  return [...views].sort((a, b) => due(a).localeCompare(due(b)) || a.figures.remainingKobo - b.figures.remainingKobo || a.debt.personName.localeCompare(b.debt.personName));
}

export async function rejectedDebtItems(db: PennyPlanDb): Promise<DebtOutboxItem[]> {
  return db.debtOutbox.where("status").equals("rejected").toArray();
}
