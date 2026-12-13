/**
 * The guided tours' rules, with nothing on screen in them: which page has which tour, which tours a person has already
 * seen (on this phone and on their account), and where the explaining card goes next to the thing it points at.
 */
export type TourId = "home" | "activity" | "budgets" | "business";

/** The page a tour belongs to. Other pages (Insights, Settings, sheets) have none yet. */
export function tourForPath(pathname: string): TourId | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/app") return "home";
  if (path === "/app/activity") return "activity";
  if (path === "/app/budgets") return "budgets";
  if (path === "/app/business") return "business";
  return null;
}

/** Every id from every list, once. Missing lists count as empty. */
export const unionSeen = (...lists: Array<readonly string[] | null | undefined>): string[] => [...new Set(lists.flatMap((list) => list ?? []))];

/** A tour counts as seen if EITHER the account or this phone says so (a new phone must not repeat what the account saw). */
export const isTourSeen = (id: TourId, account?: readonly string[] | null, device?: readonly string[] | null): boolean => unionSeen(account, device).includes(id);

/** True when this phone knows of tours the account does not, so the account should be told. */
export const needsSync = (account: readonly string[] | null | undefined, device: readonly string[] | null | undefined): boolean => unionSeen(device).some((id) => !(account ?? []).includes(id));

// ---------------------------------------------------------------------------------------------------- this phone's copy
// Kept per person (two people can share a phone). Every read and write is wrapped: private windows and blocked storage
// throw, and a tour is a nicety that must never break the app.
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const key = (userId: string) => `pp-tours-seen:${userId}`;

export function readDeviceSeen(store: Store, userId: string): string[] {
  try {
    const parsed: unknown = JSON.parse(store.getItem(key(userId)) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function rememberSeenOnDevice(store: Store, userId: string, ids: readonly string[]) {
  try {
    store.setItem(key(userId), JSON.stringify(unionSeen(ids)));
  } catch {
    // not remembered on this phone; the account still holds it
  }
}

export function clearDeviceSeen(store: Store, userId: string) {
  try {
    store.removeItem(key(userId));
  } catch {
    // nothing to clear
  }
}

// ------------------------------------------------------------------------------------------------------- card placement
export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

export type Side = "below" | "above" | "right" | "over";

/** The thing being pointed at, with some air around it. */
export const padBox = (box: Box, pad: number): Box => ({ top: box.top - pad, left: box.left - pad, width: box.width + pad * 2, height: box.height + pad * 2 });

/**
 * Where the explaining card goes: below the target if it fits, else above, else beside it (a tall sidebar), else pinned
 * to the bottom of the screen. Always fully on screen, and horizontally centred on the target as far as the edges allow.
 */
export function placeCard(target: Box, viewport: { width: number; height: number }, card: { width: number; height: number }, gap = 14, margin = 16): { top: number; left: number; side: Side } {
  const clampLeft = (left: number) => Math.max(margin, Math.min(left, viewport.width - card.width - margin));
  const centredLeft = clampLeft(target.left + target.width / 2 - card.width / 2);
  const roomBelow = viewport.height - (target.top + target.height) - gap - margin;
  const roomAbove = target.top - gap - margin;
  const roomRight = viewport.width - (target.left + target.width) - gap - margin;

  if (roomBelow >= card.height) return { top: target.top + target.height + gap, left: centredLeft, side: "below" };
  if (roomAbove >= card.height) return { top: target.top - gap - card.height, left: centredLeft, side: "above" };
  if (roomRight >= card.width) {
    const top = Math.max(margin, Math.min(target.top + target.height / 2 - card.height / 2, viewport.height - card.height - margin));
    return { top, left: target.left + target.width + gap, side: "right" };
  }
  return { top: Math.max(margin, viewport.height - card.height - margin), left: centredLeft, side: "over" };
}
