/** "2026-10" as a month name. The period is the person's own calendar month, so it is read as UTC noon to stay in that month everywhere. */
export const monthOf = (period: string, withYear = false): string => new Date(`${period}-15T12:00:00Z`).toLocaleDateString("en-NG", { month: "long", ...(withYear && { year: "numeric" }), timeZone: "UTC" });

/** "Friday 24 October" from a plain date like "2026-10-24". */
export const dayName = (date: string): string => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** "6 Oct" */
export const shortDay = (date: string): string => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-NG", { day: "numeric", month: "short", timeZone: "UTC" });
