import Dexie from "dexie";
import { PennyPlanDb } from "./db";
import { hasUnsynced } from "./outbox";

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
  await db.transaction("rw", [db.entries, db.outbox, db.debts, db.debtIncreases, db.debtOutbox, db.meta], async () => {
    await db.entries.clear();
    await db.outbox.clear();
    await db.debts.clear();
    await db.debtIncreases.clear();
    await db.debtOutbox.clear();
    await db.meta.clear();
  });
}

// ------------------------------------------------------------------------------------------------ switching person, without losing anything

const parkedName = (ownerId: string): string => `pennyplan-parked-${ownerId}`;

type Tables = Pick<PennyPlanDb, "entries" | "outbox" | "debts" | "debtIncreases" | "debtOutbox" | "meta">;
const tablesOf = (d: Tables) => [d.entries, d.outbox, d.debts, d.debtIncreases, d.debtOutbox, d.meta] as const;

/** Replaces everything in `to` with a copy of everything in `from`. Outbox rows keep their order (`seq`). */
async function copyAll(from: PennyPlanDb, to: PennyPlanDb): Promise<void> {
  const rows = await Promise.all(tablesOf(from).map((t) => t.toArray()));
  await to.transaction("rw", [...tablesOf(to)], async () => {
    const targets = tablesOf(to);
    for (const [i, table] of targets.entries()) {
      await table.clear();
      if (rows[i].length > 0) await (table as unknown as { bulkAdd(items: unknown[]): Promise<unknown> }).bulkAdd(rows[i]);
    }
  });
}

/**
 * A different account has signed in on a phone that holds someone else's diary. Nothing is asked and nothing is lost:
 *  - what the other person already sent is on the server (their diary refills on their next sign-in), so it is dropped here;
 *  - what they have NOT sent (waiting or refused) is set aside in a store of its own, `pennyplan-parked-<their id>`, which only
 *    that person's sign-in ever opens again. It never mixes with this person's diary and is never sent from this account;
 *  - if THIS person set work aside earlier, it is handed back.
 * The order keeps every step safe to stop halfway: copy out, then clear, then copy back, and a parked copy is deleted only after
 * it has been copied back.
 */
export async function switchOwner(db: PennyPlanDb, userId: string): Promise<"ok" | "mismatch"> {
  const current = await db.meta.get(OWNER_KEY);
  if (!current || current.value === userId) return bindOwner(db, userId);

  if (await hasUnsynced(db)) {
    const parked = new PennyPlanDb(parkedName(current.value));
    try {
      await copyAll(db, parked);
    } finally {
      parked.close();
    }
  }
  await clearLocalData(db);

  if (await Dexie.exists(parkedName(userId))) {
    const back = new PennyPlanDb(parkedName(userId));
    try {
      await copyAll(back, db);
      await back.delete();
    } catch {
      back.close(); // keep the parked copy; this person starts with an empty phone and still gets everything from the server
    }
  }
  return bindOwner(db, userId);
}

export interface SavedProfile {
  ownerId: string | null;
  name: string | null;
  lang: "EN" | "PCM";
}

/** Remembered so the diary can open with no signal, in the right language, for the right person. */
export async function saveProfile(db: PennyPlanDb, profile: { id: string; name: string | null; lang: "EN" | "PCM" }): Promise<void> {
  if ((await bindOwner(db, profile.id)) !== "ok") return; // never overwrite another person's details
  await db.meta.bulkPut([
    { key: "profileName", value: profile.name ?? "" },
    { key: "profileLang", value: profile.lang },
  ]);
}

export async function savedProfile(db: PennyPlanDb): Promise<SavedProfile> {
  const [owner, name, lang] = await Promise.all([db.meta.get(OWNER_KEY), db.meta.get("profileName"), db.meta.get("profileLang")]);
  return { ownerId: owner?.value ?? null, name: name?.value || null, lang: lang?.value === "PCM" ? "PCM" : "EN" };
}
