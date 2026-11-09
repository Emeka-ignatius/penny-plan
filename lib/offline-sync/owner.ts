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
  await db.transaction("rw", [db.entries, db.outbox, db.debts, db.debtIncreases, db.debtOutbox, db.meta], async () => {
    await db.entries.clear();
    await db.outbox.clear();
    await db.debts.clear();
    await db.debtIncreases.clear();
    await db.debtOutbox.clear();
    await db.meta.clear();
  });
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
