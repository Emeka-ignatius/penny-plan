"use client";

import { formatNaira } from "@/lib/money";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { useCopy } from "@/app/app/_lib/use-t";
import { paidPercent, type PageSummary } from "../_lib/debt-view";

/**
 * The navy card at the top: what is owed, what has been paid and what is left, one bar, and one quiet line. Plain shapes only
 * (no blur or gradient), so it is cheap to draw on a low-end phone. It says "left", never anything that sounds like an alarm.
 */
export function DebtSummary({ summary, planned }: { summary: PageSummary; planned: { plannedKobo: number; paidKobo: number } | null }) {
  const d = useCopy(debtsArea);
  const percent = paidPercent(summary.paidKobo, summary.owedKobo);
  const line = [d.peopleCount(summary.openCount), summary.clearedThisWeek > 0 ? d.clearedThisWeek(summary.clearedThisWeek) : null].filter(Boolean).join(" · ");

  return (
    <section aria-labelledby="debt-summary" className="relative overflow-hidden rounded-pp-xl bg-pp-hero p-5 text-pp-on-hero dark:border dark:border-pp-outline">
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-pp-on-hero/5" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-8 size-56 rounded-full bg-pp-on-hero/5" />
      <div className="relative">
        <h2 id="debt-summary" className="text-overline uppercase text-pp-brand-on-dark">
          {d.sectionTitle}
        </h2>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2" aria-label={d.summaryAria(formatNaira(summary.owedKobo), formatNaira(summary.paidKobo), formatNaira(summary.remainingKobo))}>
          <span className="pp-num text-amount-hero">{formatNaira(summary.remainingKobo)}</span>
          <span className="text-body-md opacity-80">{d.left}</span>
        </p>

        <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={d.progressLabel(percent)} className="mt-4 block h-3 w-full overflow-hidden rounded-full bg-pp-on-hero/20">
          <span className="pp-motion block h-full rounded-full bg-pp-brand-on-dark transition-[width] duration-300 ease-pp" style={{ width: `${percent}%` }} />
        </span>

        <dl className="mt-4 grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <dt className="text-label-sm opacity-80">{d.owed}</dt>
            <dd className="pp-num text-amount-md">{formatNaira(summary.owedKobo)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-label-sm opacity-80">{d.paid}</dt>
            <dd className="pp-num text-amount-md">{formatNaira(summary.paidKobo)}</dd>
          </div>
        </dl>

        <p className="pp-num mt-4 text-body-md text-pp-brand-on-dark">{line}</p>
        {planned && <p className="pp-num mt-1 text-body-sm opacity-80">{d.plannedLine(formatNaira(planned.plannedKobo), formatNaira(planned.paidKobo))}</p>}
      </div>
    </section>
  );
}
