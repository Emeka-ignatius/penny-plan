"use client";

import { Card } from "@/components/ui/card";
import { formatNaira } from "@/lib/money";
import { useWeekdayPattern } from "@/lib/queries/insights";
import { useApp } from "../../_components/app-provider";
import { topDays } from "../_lib/budgets";

const WEEKS = 6;

/**
 * The days money usually comes in, from what the person logged. A record of their own habit, never a promise or an
 * advice to borrow or save. Shows nothing until there are at least three weeks to learn from.
 */
export function IncomePanel() {
  const { copy } = useApp();
  const pattern = useWeekdayPattern("INCOME", { weeks: WEEKS });
  const days = topDays(pattern.data);
  if (!pattern.data || days.length === 0) return null;

  return (
    <Card aria-labelledby="income-rhythm" className="space-y-3 rounded-pp-lg p-4 shadow-none">
      <div>
        <h2 id="income-rhythm" className="text-title-md">
          {copy.incomeTitle}
        </h2>
        <p className="pp-num text-body-md font-semibold text-pp-income">{copy.incomeWeek(formatNaira(pattern.data.averageWeeklyKobo))}</p>
      </div>
      <ul className="space-y-2">
        {days.map((d) => (
          <li key={d.weekday} className="pp-num rounded-pp-md bg-pp-sunken px-3 py-2.5 text-body-md">
            {copy.incomeDay(copy.weekdayNames[d.weekday - 1], formatNaira(d.averageKobo), d.daysWithEntries, pattern.data.weeks)}
          </li>
        ))}
      </ul>
      <p className="text-body-sm text-pp-ink-subtle">{copy.incomeNote(pattern.data.weeks)}</p>
    </Card>
  );
}
