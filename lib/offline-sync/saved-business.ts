import { isBusinessSells, type BusinessSells } from "@/lib/business/business-sells";
import { PennyPlanDb } from "./db";
import { bindOwner } from "./owner";

const KEY = "business";

/** What the phone remembers about the person's business, so the business screens open with no signal. The same fields the API gives. */
export interface SavedBusiness {
  name: string;
  /** a calendar day, "2026-09-01" */
  startedOn: string;
  openingCashKobo: number | null;
  /** Business mode turned off: the entries are kept, the screens are hidden */
  paused: boolean;
  /** what the business sells, for the sale suggestions with no signal; null or missing when it has not said (an older row too) */
  sells?: BusinessSells | null;
}

/** What was last heard: a business, or "this person has none". Nothing at all (null) means the phone has not been told yet. */
export type SavedBusinessAnswer = { business: SavedBusiness | null } | null;

/**
 * Remembers the last answer from the server about the person's business (one `meta` row, no schema change). Why: with no signal and
 * nothing cached, the business home could not tell a business owner from anyone else and would have to hide itself. Only the person's
 * own details are kept, never another person's: a row is written only for the person this phone belongs to, and `clearLocalData` and
 * `switchOwner` clear and park it with the rest of the diary.
 */
export async function saveBusiness(db: PennyPlanDb, userId: string, business: SavedBusiness | null): Promise<void> {
  if ((await bindOwner(db, userId)) !== "ok") return; // never overwrite another person's details
  await db.meta.put({ key: KEY, value: JSON.stringify({ business }) });
}

export async function savedBusiness(db: PennyPlanDb): Promise<SavedBusinessAnswer> {
  const row = await db.meta.get(KEY);
  if (!row) return null;
  try {
    const parsed = JSON.parse(row.value) as { business?: Partial<SavedBusiness> | null };
    const b = parsed.business;
    if (b === null) return { business: null };
    if (!b || typeof b.name !== "string" || typeof b.startedOn !== "string") return null;
    return { business: { name: b.name, startedOn: b.startedOn, openingCashKobo: typeof b.openingCashKobo === "number" ? b.openingCashKobo : null, paused: b.paused === true, ...(isBusinessSells(b.sells) && { sells: b.sells }) } };
  } catch {
    return null; // an unreadable row is the same as never having been told
  }
}
