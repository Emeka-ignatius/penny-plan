import { cache } from "react";
import type { components } from "@/lib/api/schema";

export type SharedWrap = components["schemas"]["SharedWrapResponse"];

/** The secret part of a share link: 22 URL-safe characters. Anything else is not a link we made, so we never ask the API. */
export const isShareToken = (value: string): boolean => /^[A-Za-z0-9_-]{22}$/.test(value);

/** "October" from "2026-10". Read as UTC noon so the month is the same everywhere. */
const monthName = (period: string): string => new Date(`${period}-15T12:00:00Z`).toLocaleDateString("en-NG", { month: "long", timeZone: "UTC" });

/** The words on the public page and its preview picture: counts only, from nobody in particular. */
export function sharedWords(card: SharedWrap) {
  const month = monthName(card.period);
  return {
    month,
    title: `Someone showed up on ${card.daysLogged} of ${card.daysInMonth} days in ${month}`,
    streak: card.bestStreak >= 2 ? `${card.bestStreak} days in a row` : null,
    milestones: card.milestones > 0 ? `${card.milestones} ${card.milestones === 1 ? "milestone" : "milestones"}` : null,
  };
}

/** The words on the tall picture made to post to a Status: first person, because the person posts it as their own. Counts only. */
export function statusWords(card: SharedWrap) {
  const month = monthName(card.period);
  return {
    month,
    line: `I showed up on ${card.daysLogged} of ${card.daysInMonth} days in ${month}`,
    streak: card.bestStreak >= 2 ? `${card.bestStreak} days in a row` : null,
    milestones: card.milestones > 0 ? `${card.milestones} ${card.milestones === 1 ? "milestone" : "milestones"}` : null,
  };
}

/**
 * Opens a shared wrap by its secret link, from the server, with no sign-in. Null for a link that is badly formed, stopped,
 * or never existed (the API answers the same for all three). Asked once per request even when the page, its title and its
 * preview picture all want it.
 */
export const fetchSharedWrap = cache(async (token: string): Promise<SharedWrap | null> => {
  const base = process.env.API_URL;
  if (!base || !isShareToken(token)) return null;
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/v1/public/wraps/${token}`, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    return res.ok ? ((await res.json()) as SharedWrap) : null;
  } catch {
    return null;
  }
});
