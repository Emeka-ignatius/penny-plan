import type { LocalDebt, LocalIncrease, PennyPlanDb, ServerDebt, ServerDebtRow, ServerIncrease } from "./db";

/**
 * The part of debts that the SYNC needs on every screen: turning the server's copy into the phone's shape, and bringing the server's
 * debts onto this phone. Kept apart from `debts.ts` (the operations the debt screens use) so the sync does not carry them.
 */
export const debtFromServer = (s: ServerDebtRow): LocalDebt => ({
  id: s.id,
  direction: s.direction as LocalDebt["direction"],
  personName: s.personName,
  initialKobo: s.initialKobo,
  dueOn: s.dueOn,
  note: s.note,
  forgivenAt: s.forgivenAt ? new Date(s.forgivenAt).toISOString() : null,
  celebratedAt: s.celebratedAt ? new Date(s.celebratedAt).toISOString() : null,
  clientUpdatedAt: new Date(s.clientUpdatedAt).toISOString(),
  deleted: s.deletedAt !== null,
  synced: true,
});

export const increaseFromServer = (s: ServerIncrease): LocalIncrease => ({
  id: s.id,
  debtId: s.debtId,
  amountKobo: s.amountKobo,
  addedOn: s.addedOn,
  note: s.note,
  clientUpdatedAt: new Date(s.clientUpdatedAt).toISOString(),
  deleted: s.deletedAt !== null,
  synced: true,
});

/** Which debts and increases were already safely on the server BEFORE a list was asked for (see `mergeServerDebts`). */
export interface SyncedSnapshot {
  debts: Set<string>;
  increases: Set<string>;
}

export async function snapshotSynced(db: PennyPlanDb): Promise<SyncedSnapshot> {
  const [debts, increases] = await Promise.all([db.debts.filter((d) => d.synced).primaryKeys(), db.debtIncreases.filter((i) => i.synced).primaryKeys()]);
  return { debts: new Set(debts as string[]), increases: new Set(increases as string[]) };
}

const sameDebt = (a: LocalDebt, b: LocalDebt) =>
  a.direction === b.direction && a.personName === b.personName && a.initialKobo === b.initialKobo && a.dueOn === b.dueOn && a.note === b.note && a.forgivenAt === b.forgivenAt && a.celebratedAt === b.celebratedAt && a.deleted === b.deleted;
const sameIncrease = (a: LocalIncrease, b: LocalIncrease) => a.amountKobo === b.amountKobo && a.addedOn === b.addedOn && a.note === b.note && a.deleted === b.deleted;

/**
 * Brings the server's debts onto this phone (a new phone, or a change made on another one). The phone's own unsent work always wins:
 * anything waiting in the debt outbox, or edited more recently here, is left alone.
 *
 * A debt that this phone holds as safely sent but the server no longer lists was deleted on another phone. That is only believed for
 * what was already sent BEFORE the list was asked for (`before`): something sent while the list was on its way is not in that list yet.
 */
export async function mergeServerDebts(db: PennyPlanDb, server: ServerDebt[], before: SyncedSnapshot): Promise<number> {
  let changed = 0;
  await db.transaction("rw", db.debts, db.debtIncreases, db.debtOutbox, async () => {
    const waiting = new Set((await db.debtOutbox.toArray()).map((o) => o.itemId));
    const seenDebts = new Set<string>();
    const seenIncreases = new Set<string>();

    for (const s of server) {
      seenDebts.add(s.id);
      const incoming = debtFromServer(s);
      const local = await db.debts.get(s.id);
      const newerHere = local && Date.parse(local.clientUpdatedAt) > Date.parse(incoming.clientUpdatedAt);
      if (!waiting.has(s.id) && !newerHere && !(local && local.synced && local.clientUpdatedAt === incoming.clientUpdatedAt && sameDebt(local, incoming))) {
        await db.debts.put(incoming);
        changed++;
      }
      for (const inc of s.increases) {
        seenIncreases.add(inc.id);
        const next = increaseFromServer(inc);
        const had = await db.debtIncreases.get(inc.id);
        const hereNewer = had && Date.parse(had.clientUpdatedAt) > Date.parse(next.clientUpdatedAt);
        if (!waiting.has(inc.id) && !hereNewer && !(had && had.synced && had.clientUpdatedAt === next.clientUpdatedAt && sameIncrease(had, next))) {
          await db.debtIncreases.put(next);
          changed++;
        }
      }
    }

    for (const d of await db.debts.toArray()) {
      if (!d.deleted && d.synced && before.debts.has(d.id) && !waiting.has(d.id) && !seenDebts.has(d.id)) {
        await db.debts.put({ ...d, deleted: true });
        changed++;
      }
    }
    for (const i of await db.debtIncreases.toArray()) {
      if (!i.deleted && i.synced && before.increases.has(i.id) && !waiting.has(i.id) && !seenIncreases.has(i.id)) {
        await db.debtIncreases.put({ ...i, deleted: true });
        changed++;
      }
    }
  });
  return changed;
}
