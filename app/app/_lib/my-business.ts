import type { SavedBusiness, SavedBusinessAnswer } from "@/lib/offline-sync/saved-business";

/**
 * What the business screens need to know about the person's business:
 *  - loading: not known yet
 *  - off:     no business to show (never turned on, or the server does not have Business mode yet)
 *  - paused:  turned off in Settings; the entries are kept, the screens are hidden
 *  - on:      a business to show
 */
export type MyBusiness = { status: "loading" | "off" } | { status: "paused" | "on"; business: SavedBusiness };

/**
 * The server's answer wins (and is remembered on the phone by the caller). Only when the server could not be asked (no signal) does the
 * phone's last answer count. While the server has not answered yet, nothing is known: a remembered business is NOT shown first, so a
 * business that was turned off on another device never flashes up as if it were on.
 *  - `answer`: the server's reply (a business, or none), or undefined while waiting or after a failure
 *  - `failed`: the question could not be answered (offline, signed out, busy)
 *  - `saved`:  what the phone remembers; undefined while it is still being read
 */
export function resolveMyBusiness({ answer, failed, saved }: { answer: SavedBusinessAnswer | undefined; failed: boolean; saved: SavedBusinessAnswer | undefined }): MyBusiness {
  const known = answer ?? (failed ? saved : undefined);
  if (known === undefined) return { status: "loading" };
  if (known === null || !known.business) return { status: "off" };
  return { status: known.business.paused ? "paused" : "on", business: known.business };
}
