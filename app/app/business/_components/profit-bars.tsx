import { formatNaira } from "@/lib/money";
import type { DayFigures } from "@/lib/business/business-math";

const asDate = (day: string) => new Date(`${day}T12:00:00`);
const HALF = 56; // px above and below the line

/**
 * Daily net profit as plain bars: a profit rises from the line in green, a loss hangs below it in red (never the only signal: the list
 * underneath says every day in words). No chart library, so the Business home stays light. Decoration for sighted people.
 */
export function ProfitBars({ days, profitWord, lossWord }: { days: DayFigures[]; profitWord: string; lossWord: string }) {
  const max = Math.max(1, ...days.map((d) => Math.abs(d.netProfitKobo)));
  const height = (kobo: number) => (kobo === 0 ? 0 : Math.max(3, Math.round((Math.abs(kobo) / max) * HALF)));
  return (
    <>
      <div aria-hidden className="space-y-1">
        <div className="flex items-stretch gap-0.5" style={{ height: HALF * 2 }}>
          {days.map((d) => (
            <div key={d.day} className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-end" style={{ height: HALF }}>
                {d.netProfitKobo > 0 && <span className="w-full rounded-t-pp-sm" style={{ height: height(d.netProfitKobo), background: "var(--pp-income)" }} />}
              </div>
              <div className="flex items-start" style={{ height: HALF }}>
                {d.netProfitKobo < 0 && <span className="w-full rounded-b-pp-sm" style={{ height: height(d.netProfitKobo), background: "var(--pp-error)" }} />}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-0.5">
          {days.map((d, i) => {
            const date = asDate(d.day);
            const show = date.getDate() === 1 || (date.getDate() % 5 === 0 && i < days.length - 2);
            return (
              <span key={d.day} className="min-w-0 flex-1 text-center text-label-sm text-pp-ink-muted">
                {show ? date.getDate() : ""}
              </span>
            );
          })}
        </div>
      </div>
      <ul className="sr-only">
        {days.map((d) => (
          <li key={d.day}>
            {asDate(d.day).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" })}: {formatNaira(Math.abs(d.netProfitKobo))} {d.netProfitKobo < 0 ? lossWord : profitWord}
          </li>
        ))}
      </ul>
    </>
  );
}
