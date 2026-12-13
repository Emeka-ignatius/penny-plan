import { listEntries } from "@/lib/queries/entries";
import type { PennyPlanDb } from "@/lib/offline-sync/db";
import { mergeServerEntries } from "@/lib/offline-sync/hydrate";
import { recentEntries } from "@/lib/offline-sync/outbox";

const PAGE = 100;
const MAX_PAGES = 5;

/**
 * Makes sure this phone holds every entry from `start` onwards (a new phone, or a long period): fetches what is
 * missing from the server and merges it in without touching anything still waiting to send. Returns how many
 * entries were added. Safe to call when offline: it throws, and the caller carries on with what the phone has.
 */
export async function ensureCovered(db: PennyPlanDb, start: Date, isCancelled: () => boolean = () => false): Promise<number> {
  // "all": how far back the PHONE reaches, whatever kind of entry it is (the server's list holds both kinds, so counting only personal ones would fetch pages again and again)
  const oldest = (await recentEntries(db, 1000, "all")).at(-1);
  if (oldest && Date.parse(oldest.occurredAt) <= start.getTime()) return 0;
  let added = 0;
  let to = oldest?.occurredAt;
  for (let page = 0; page < MAX_PAGES && !isCancelled(); page++) {
    const result = await listEntries({ limit: PAGE, from: start.toISOString(), ...(to ? { to } : {}) });
    const merged = await mergeServerEntries(db, result.items);
    added += merged;
    if (result.items.length < PAGE || merged === 0) break;
    to = result.items.at(-1)?.occurredAt;
  }
  return added;
}
