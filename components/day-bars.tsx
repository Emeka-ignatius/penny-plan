import { formatNaira, formatNairaShort } from "@/lib/money";

const WEEKDAY = ["S", "M", "T", "W", "T", "F", "S"];
const localKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const asDate = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`);

interface Day {
  date: string;
  expenseKobo: number;
}

interface Props {
  days: Day[];
  /** "weekday": M T W..., an amount over each bar. "dayOfMonth": a bar per day, numbered every few days. */
  labels?: "weekday" | "dayOfMonth";
  /** the period before, day for day (same position), drawn as a lighter bar beside each day */
  compare?: Day[];
}

/**
 * Bar fills (DESIGN.md, Colors, Dark mode, Charts). Plain bars use --pp-chart-bar (navy at 30% in light, #F1F5F9 at 35%
 * in dark). With a comparison, light keeps navy at 55% (this period) and 14% (the one before); dark uses chart-bar and
 * chart-bar at 40%. Exported so a legend can use the same swatches.
 */
export const BAR_PLAIN = "bg-pp-chart-bar";
export const BAR_THIS = "bg-[color-mix(in_srgb,var(--pp-navy)_55%,transparent)] dark:bg-pp-chart-bar";
export const BAR_BEFORE = "bg-[color-mix(in_srgb,var(--pp-navy)_14%,transparent)] dark:bg-[color-mix(in_srgb,var(--pp-chart-bar)_40%,transparent)]";
const BAR_TODAY = "bg-pp-brand";

/**
 * Spending by day, drawn as plain bars: today in orange, the rest in the plain chart-bar tone. With `compare`, last week's matching
 * day sits beside each bar in a lighter tone. It is decoration for sighted people; the list underneath says every
 * value in words, so nothing depends on seeing the bars.
 */
export function DayBars({ days, labels = "weekday", compare }: Props) {
  const todayKey = localKey(new Date());
  const max = Math.max(1, ...days.map((d) => d.expenseKobo), ...(compare ?? []).map((d) => d.expenseKobo));
  const dense = labels === "dayOfMonth";
  const height = (kobo: number) => (kobo > 0 ? Math.max(6, Math.round((kobo / max) * 88)) : 4);
  return (
    <>
      <div className={dense ? "flex h-32 items-end gap-0.5" : "flex h-32 items-end gap-2"} aria-hidden>
        {days.map((d, i) => {
          const isToday = d.date.slice(0, 10) === todayKey;
          const date = asDate(d.date);
          const showLabel = dense ? date.getDate() === 1 || (date.getDate() % 5 === 0 && i < days.length - 2) : true;
          const before = compare?.[i];
          return (
            <div key={d.date} className="flex flex-1 flex-col items-center justify-end gap-1">
              {!dense && <span className="pp-num text-label-sm text-pp-ink-muted">{d.expenseKobo > 0 ? formatNairaShort(d.expenseKobo) : ""}</span>}
              <div className="flex w-full items-end justify-center gap-0.5">
                {before && <span className={`w-full rounded-t-pp-sm ${BAR_BEFORE}`} style={{ height: height(before.expenseKobo) }} />}
                <span className={`w-full rounded-t-pp-sm ${isToday ? BAR_TODAY : compare ? BAR_THIS : BAR_PLAIN}`} style={{ height: height(d.expenseKobo) }} />
              </div>
              <span className={`h-4 text-label-sm ${isToday ? "text-pp-brand" : "text-pp-ink-muted"}`}>{showLabel ? (dense ? date.getDate() : WEEKDAY[date.getDay()]) : ""}</span>
            </div>
          );
        })}
      </div>
      <ul className="sr-only">
        {days.map((d, i) => (
          <li key={d.date}>
            {asDate(d.date).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" })}: {formatNaira(d.expenseKobo)}
            {compare?.[i] ? `, a week earlier ${formatNaira(compare[i].expenseKobo)}` : ""}
          </li>
        ))}
      </ul>
    </>
  );
}
