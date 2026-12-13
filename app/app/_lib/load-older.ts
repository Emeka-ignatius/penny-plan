import type { PennyPlanDb } from "@/lib/offline-sync/db";
import { mergeServerEntries } from "@/lib/offline-sync/hydrate";
import { recentEntries } from "@/lib/offline-sync/outbox";
import { listEntries } from "@/lib/queries/entries";

/**
 * Fetches the page of entries older than anything this phone holds, for the two Activity screens. It carries on from the oldest entry
 * of ANY kind: the server's page holds personal and business entries together, and counting from the oldest of one kind would see a
 * page of the other kind the phone already has as "nothing more". Returns how many were new, or null when there was nothing to start from.
 */
export async function loadOlderEntries(db: PennyPlanDb, limit: number): Promise<number | null> {
  const oldest = (await recentEntries(db, 10_000, "all")).at(-1);
  if (!oldest) return null;
  const page = await listEntries({ limit, to: oldest.occurredAt });
  return mergeServerEntries(db, page.items);
}
