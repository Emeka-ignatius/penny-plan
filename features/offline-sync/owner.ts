import type { PennyPlanDb } from "./db";

const OWNER_KEY = "ownerId";

/**
 * Entries on this phone belong to whoever created them. If a DIFFERENT person signs in on the same phone, their
 * account must never receive the first person's entries, and they must never see them.
 *
 *  - "ok":       first sign-in here, or the same person: sync as normal.
 *  - "mismatch": a different account. Do NOT sync. Ask what to do (see clearLocalData).
 */
export async function bindOwner(db: PennyPlanDb, userId: string): Promise<"ok" | "mismatch"> {
  const row = await db.meta.get(OWNER_KEY);
  if (!row) {
    await db.meta.put({ key: OWNER_KEY, value: userId });
    return "ok";
  }
  return row.value === userId ? "ok" : "mismatch";
}

/**
 * Wipes everything stored on this phone for the previous person. Call it only after they have been told what will be
 * lost: anything still waiting to send is deleted with it. Check `hasUnsynced` first and show the number.
 */
export async function clearLocalData(db: PennyPlanDb): Promise<void> {
  await db.transaction("rw", db.entries, db.outbox, db.meta, async () => {
    await db.entries.clear();
    await db.outbox.clear();
    await db.meta.clear();
  });
}
