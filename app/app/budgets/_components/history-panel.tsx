"use client";

import { Card } from "@/components/ui/card";
import { formatNaira } from "@/lib/money";
import { useBudgetHistory } from "@/lib/queries/budgets";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { anyInexact, historyBars, showHistory, type BudgetPeriod } from "../_lib/budgets";

/**
 * How the last few finished weeks or months went against the limit the person had at the time. Shows nothing until
 * there are at least two periods to compare, and never while loading or offline: it is a nice extra, not the page.
 */
export function HistoryPanel({ period }: { period: BudgetPeriod }) {
  const { copy } = useApp();
  const history = useBudgetHistory(period);
  const data = history.data;
  if (!data || !showHistory(data)) return null;

  const { bars, limitLine } = historyBars(data.periods);
  const { summary } = data;
  const limitFor = (i: number) => formatNaira(data.periods[i].limitKobo ?? 0);

  return (
    <Card aria-labelledby="budget-history" className="space-y-4 rounded-pp-lg p-4 shadow-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="budget-history" className="text-title-md">
          {copy.budgetHistoryTitle(period)}
        </h2>
        {summary.averagePercentUsed !== null && <span className="pp-num rounded-full bg-pp-sunken px-2.5 py-1 text-label-sm text-pp-ink-muted">{copy.budgetHistoryAverage(summary.averagePercentUsed)}</span>}
      </div>

      <p className="pp-num text-body-md">{copy.budgetHistoryLine(summary.underLimitCount, summary.countedPeriods, period)}</p>

      <div className="space-y-1" aria-label={copy.budgetHistoryTitle(period)} role="group">
        <ul aria-hidden className="grid grid-flow-col auto-cols-fr gap-3 text-center">
          {bars.map((bar) => (
            <li key={bar.key} className="pp-num text-label-sm text-pp-ink-muted">
              {bar.percent === null ? "–" : `${bar.percent}%`}
            </li>
          ))}
        </ul>
        {/* the bars and the limit line share one box, so the line always sits exactly at 100% */}
        <div className="relative h-28">
          <span aria-hidden className="absolute inset-x-0 border-t border-dashed border-pp-outline-strong" style={{ bottom: `${limitLine}%` }} />
          <ul className="grid h-full grid-flow-col auto-cols-fr items-end gap-3">
            {bars.map((bar, i) => (
              <li key={bar.key} role="img" aria-label={copy.budgetHistoryBar(bar.label, bar.percent, limitFor(i))} className="flex h-full min-w-0 items-end justify-center">
                <span className={cn("pp-motion block w-full max-w-14 rounded-t-pp-sm transition-[height] duration-300 ease-pp", bar.tone === "warning" ? "bg-pp-warning" : bar.tone === "brand" ? "bg-pp-brand" : "bg-pp-sunken")} style={{ height: `${bar.tone === "none" ? 4 : bar.height}%` }} />
              </li>
            ))}
          </ul>
        </div>
        <ul aria-hidden className="grid grid-flow-col auto-cols-fr gap-3 text-center">
          {bars.map((bar) => (
            <li key={bar.key} className="truncate text-label-sm text-pp-ink-subtle">
              {bar.label}
            </li>
          ))}
        </ul>
      </div>

      {summary.unspentKobo > 0 && <p className="pp-num text-body-sm text-pp-ink-muted">{copy.budgetHistoryUnspent(formatNaira(summary.unspentKobo), period)}</p>}
      {anyInexact(data.periods) && <p className="text-body-sm text-pp-ink-subtle">{copy.budgetHistoryNotExact}</p>}
    </Card>
  );
}
