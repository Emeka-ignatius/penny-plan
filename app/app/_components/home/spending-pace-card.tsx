"use client";

import { useApp } from "@/app/app/_components/app-provider";
import { DayBars } from "@/components/day-bars";
import { formatNaira } from "@/lib/money";
import { useWeekSummary } from "@/lib/queries/insights";


/** This week by day. Words first (so it reads without the picture), then seven bars with today in orange. */
export function SpendingPaceCard() {
  const { copy } = useApp();
  const summary = useWeekSummary();
  if (!summary.data) return null;

  const { dailySpend, totals, previous } = summary.data;
  const text = [copy.paceSoFar(formatNaira(totals.expenseKobo), "week"), previous.expenseKobo > 0 ? copy.paceBefore("Last week", formatNaira(previous.expenseKobo)) : ""].filter(Boolean).join(" ");

  return (
    <section aria-labelledby="pace-title" className="rounded-pp-lg border border-pp-outline bg-pp-surface p-4">
      <h2 id="pace-title" className="text-overline uppercase text-pp-ink-muted">
        {copy.paceTitle}
      </h2>
      <p className="mt-1 text-body-md">{text}</p>
      <div className="mt-4">
        <DayBars days={dailySpend} />
      </div>
    </section>
  );
}
