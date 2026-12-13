import { promptMemory } from "@/lib/prompt-memory";

/**
 * "New feature" pop-ups: each shows ONCE per person on this phone. Closing it, "Maybe later" and "Add my first debt" all count as
 * seen, because the feature stays reachable from Budgets and Home. Kept per account so two people on one phone each see it.
 */
export const announcementMemory = (id: string, userId: string) => promptMemory(`pp-announce-${id}:${userId}`);

/** Show it only to someone who has settled in: set up, past the Home tour, nothing else open, and no debts of their own yet. */
export const showAnnouncement = (f: { signedIn: boolean; settled: boolean; busy: boolean; hasDebts: boolean; seen: boolean }): boolean => f.signedIn && f.settled && !f.busy && !f.hasDebts && !f.seen;

/**
 * "Business mode is new". Only where the server has Business mode and the person never turned it on (someone who did, or who turned it
 * off again, already knows it). It never shares a visit with the debts pop-up: `debtsClear` means that one was already gone (seen,
 * or the person keeps debts, so it never shows) when this visit began.
 */
export const showBusinessAnnouncement = (f: { signedIn: boolean; settled: boolean; busy: boolean; available: boolean; hasBusiness: boolean; debtsClear: boolean; seen: boolean }): boolean =>
  f.signedIn && f.settled && !f.busy && f.available && !f.hasBusiness && f.debtsClear && !f.seen;
