/** "2026-10" as a month name. The period is the person's own calendar month, so it is read as UTC noon to stay in that month everywhere. */
export const monthOf = (period: string, withYear = false): string => new Date(`${period}-15T12:00:00Z`).toLocaleDateString("en-NG", { month: "long", ...(withYear && { year: "numeric" }), timeZone: "UTC" });

/** "Friday 24 October" from a plain date like "2026-10-24". */
export const dayName = (date: string): string => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** "6 Oct" */
export const shortDay = (date: string): string => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-NG", { day: "numeric", month: "short", timeZone: "UTC" });

/** "2026-12" for "2026-11", for the "see you next month" page. */
export const nextPeriod = (period: string): string => {
  const [y, m] = period.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
};

/** "SUNDAY" from "2026-10-25", and 25. */
export const weekdayOf = (date: string): string => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-NG", { weekday: "long", timeZone: "UTC" });
export const dayOfMonth = (date: string): number => Number(date.slice(8, 10));

const STREAK_STEPS = [3, 7, 14, 30, 60, 100, 365];

/** The next streak milestones (badge keys) still ahead of someone whose best run was `best` days. */
export const nextStreakKeys = (best: number, count = 2): string[] => STREAK_STEPS.filter((n) => n > best).slice(0, count).map((n) => `STREAK_${n}`);

/** Which of `cells` calendar squares to tick for `logged` days. The wrap knows how many days were logged, not which, so the ticks are spread evenly. */
export const spreadTicks = (logged: number, cells: number): Set<number> => {
  const n = Math.min(Math.max(logged, 0), cells);
  return new Set(Array.from({ length: n }, (_, i) => Math.floor(((i + 0.5) * cells) / n)));
};

export type TemplatePart = { text: string } | { blank: string };

/** A line with blanks, cut into pieces: "{n} days in a row" is [{blank:"n"}, {text:" days in a row"}]. Lets a page style one value (the number) inside any language's wording. */
export const templateParts = (template: string): TemplatePart[] =>
  template
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((piece) => (/^\{\w+\}$/.test(piece) ? { blank: piece.slice(1, -1) } : { text: piece }));
