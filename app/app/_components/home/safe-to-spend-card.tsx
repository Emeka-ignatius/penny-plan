"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { useApp } from "@/app/app/_components/app-provider";
import { formatNaira } from "@/lib/money";
import { useBudgets, useSafeToSpend } from "@/lib/queries/budgets";
import { paceOf } from "@/app/app/_lib/home/pace";
import { safeTodayKobo, wholeNaira } from "@/app/app/_lib/whole-naira";

/** A thin arc: how much of this period's budget is left. Light orange so it shows on the deep blue card. */
function Ring({ fraction, label }: { fraction: number; label: string }) {
  const f = Math.max(0, Math.min(1, fraction));
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[84px] w-[84px] shrink-0" role="img" aria-label={label}>
      <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden className="-rotate-90">
        <circle cx="42" cy="42" r={r} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth="6" />
        <circle cx="42" cy="42" r={r} fill="none" stroke="var(--pp-brand-on-dark)" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${c * f} ${c}`} />
      </svg>
      <span aria-hidden className="pp-num absolute inset-0 flex flex-col items-center justify-center text-label-md leading-tight">
        {Math.round(f * 100)}%<span className="text-label-sm opacity-80">left</span>
      </span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-label-sm opacity-80">{label}</dt>
      <dd className="pp-num truncate text-amount-md">{value}</dd>
    </div>
  );
}

/** The Home hero: one big number, what it is out of, and three plain figures behind it. */
export function SafeToSpendCard() {
  const { copy } = useApp();
  const safe = useSafeToSpend();
  const budgets = useBudgets();

  if (safe.isPending) return <Skeleton aria-hidden className="h-[220px] rounded-pp-xl" />;
  if (!safe.data) return null; // no signal and nothing cached: say nothing rather than show an empty card

  const d = safe.data;
  const overall = budgets.data?.find((b) => b.categoryId === null && b.period === d.period);
  const fraction = overall && overall.amountKobo > 0 ? overall.remainingKobo / overall.amountKobo : null;
  const pace = overall ? paceOf({ amountKobo: overall.amountKobo, remainingKobo: overall.remainingKobo, periodStart: overall.periodStart, periodEnd: overall.periodEnd }) : null;
  // Daily figures in whole naira, rounded down; what is left for the period stays exact.
  const left = safeTodayKobo(d.leftTodayKobo);
  const daily = d.dailyAllowanceKobo !== null ? wholeNaira(d.dailyAllowanceKobo) : null;

  return (
    <section aria-labelledby="safe-title" className="rounded-pp-xl bg-pp-hero p-5 text-pp-on-hero dark:border dark:border-pp-outline">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="safe-title" className="text-overline uppercase">
              {copy.safeOverline}
            </h2>
            {pace && <Badge variant="secondary" className="rounded-full border-0 bg-pp-on-hero/10 px-2 py-0.5 text-label-sm font-semibold text-pp-on-hero shadow-none hover:bg-pp-on-hero/10">{pace === "on_track" ? copy.paceOnTrack : copy.paceAhead}</Badge>}
          </div>
          {left !== null && (
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
              <span className="pp-num text-amount-hero">{formatNaira(left)}</span>
              {daily !== null && <span className="pp-num text-body-sm opacity-80">of {formatNaira(daily)} a day</span>}
            </p>
          )}
        </div>
        {fraction !== null && <Ring fraction={fraction} label={copy.percentLeft(Math.round(Math.max(0, Math.min(1, fraction)) * 100))} />}
      </div>

      {d.remainingInPeriodKobo !== null && <p className="mt-2 text-body-md text-pp-brand-on-dark">{copy.leftFor(formatNaira(Math.max(0, d.remainingInPeriodKobo)), d.period, d.daysLeft)}</p>}
      <p className="mt-1 text-body-sm opacity-80">{d.message}</p>

      <dl className="mt-4 grid grid-cols-3 gap-3 rounded-pp-md bg-pp-on-hero/10 p-3">
        <Stat label={copy.dailyLimit} value={daily !== null ? formatNaira(daily) : "–"} />
        <Stat label={copy.spentToday} value={formatNaira(d.spentTodayKobo)} />
        <Stat label={copy.leftThisPeriod(d.period)} value={d.remainingInPeriodKobo !== null ? formatNaira(Math.max(0, d.remainingInPeriodKobo)) : "–"} />
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {d.basis !== "budget" ? (
          <Link href="/app/budgets" className={buttonVariants({ variant: "tonal", size: "app" })}>
            {copy.setLimit}
          </Link>
        ) : (
          <span />
        )}
        <Link href="/app/budgets" className="flex min-h-touch items-center text-label-md text-pp-brand-on-dark">
          {copy.viewBreakdown}
        </Link>
      </div>
    </section>
  );
}
