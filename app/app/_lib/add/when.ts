/**
 * When a spend happened, the way people say it: today, yesterday, or a day they pick. It is kept as that choice (not as
 * a clock time) so a sheet left open overnight still means "today" when it is finally saved.
 */
export type When = "today" | "yesterday" | string; // a picked day is "YYYY-MM-DD", the phone's own calendar

const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const daysAgo = (n: number, now: Date): Date => {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d;
};

/** Which choice an existing moment is (a reading of typed words may say "yesterday" or a past date). */
export function whenFromIso(iso: string, now: Date = new Date()): When {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return "today";
  const key = dayKey(at);
  if (key === dayKey(now)) return "today";
  if (key === dayKey(daysAgo(1, now))) return "yesterday";
  return key;
}

/** The moment to save: the chosen day at the time of day it is now, never in the future. */
export function isoFromWhen(when: When, now: Date = new Date()): string {
  if (when === "today") return now.toISOString();
  if (when === "yesterday") return daysAgo(1, now).toISOString();
  const [y, m, d] = when.split("-").map(Number);
  if (!y || !m || !d) return now.toISOString();
  const picked = new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds());
  return picked.getTime() > now.getTime() ? now.toISOString() : picked.toISOString();
}

/** "12 Oct" for a picked day. */
export const pickedLabel = (when: string): string => {
  const [y, m, d] = when.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
};
