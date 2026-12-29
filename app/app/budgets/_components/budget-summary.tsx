"use client";

import { CircleCheckBig, CirclePlus, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/money";
import { paceOf } from "@/app/app/_lib/home/pace";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { fillPercent, perDayKobo, quickRaises, todayLabel, usedPercent, type Budget } from "../_lib/budgets";

interface Props {
  budget: Budget;
  onAdjust: (id: string) => void;
  /** change the limit to this amount right away (the screen offers Undo) */
  onQuickRaise: (budget: Budget, amountKobo: number) => void;
  busy: boolean;
}

/** A small coloured dot that names a figure, so colour is never the only signal (the words are always there too). */
const Dot = ({ className }: { className: string }) => <span aria-hidden className={cn("mr-1.5 inline-block size-2 rounded-full", className)} />;

/**
 * The navy card at the top: what is left of the overall limit, how far through the period you are, three plain
 * figures, and one-tap ways to change the limit. The two flat circles in the corner are decoration only (no blur or
 * gradient, so it is cheap to draw on a low-end phone).
 */
export function BudgetSummary({ budget, onAdjust, onQuickRaise, busy }: Props) {
  const { copy } = useApp();
  const over = budget.remainingKobo < 0;
  const pace = paceOf({ amountKobo: budget.amountKobo, remainingKobo: budget.remainingKobo, periodStart: budget.periodStart, periodEnd: budget.periodEnd });
  const perDay = perDayKobo(budget);
  const percent = fillPercent(budget); // the bar only
  const used = usedPercent(budget); // the words
  const raises = quickRaises(budget);
  const calm = !over && pace !== "ahead";

  return (
    <section aria-labelledby="budget-summary" className="relative overflow-hidden rounded-pp-xl bg-pp-hero p-5 text-pp-on-hero dark:border dark:border-pp-outline">
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-pp-on-hero/5" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-8 size-56 rounded-full bg-pp-on-hero/5" />

      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 id="budget-summary" className="text-overline uppercase text-pp-brand-on-dark">
              {copy.leftThisPeriod(budget.period)}
            </h2>
            <span className="pp-num rounded-full bg-pp-on-hero/10 px-2.5 py-1 text-label-sm">{copy.budgetBadge(todayLabel(budget.period), budget.daysLeft)}</span>
          </div>
          <Button type="button" variant="tonal" disabled={busy} onClick={() => onAdjust(budget.id)} className="h-11 shrink-0 gap-1.5 rounded-full px-4">
            <CirclePlus aria-hidden strokeWidth={1.75} />
            {copy.budgetAdjust}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="pp-num text-amount-hero">{over ? copy.budgetOverBy(formatNaira(-budget.remainingKobo)) : formatNaira(budget.remainingKobo)}</span>
              <span className="pp-num text-body-md opacity-80">{over ? `of ${formatNaira(budget.amountKobo)}` : `${copy.budgetRemainingOf} ${formatNaira(budget.amountKobo)}`}</span>
            </p>
            {perDay !== null && <p className="pp-num mt-1 text-body-md text-pp-brand-on-dark">{copy.budgetPerDay(formatNaira(perDay), budget.daysLeft)}</p>}
          </div>
          <div className="pp-num text-right">
            <p className="text-label-lg">{copy.budgetUsedPct(used)}</p>
            <p className="text-body-sm opacity-80">{copy.budgetRecordedSpent(formatNaira(budget.spentKobo))}</p>
          </div>
        </div>

        <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={copy.budgetUsedPct(used)} className="mt-4 block h-3 w-full overflow-hidden rounded-full bg-pp-on-hero/20">
          <span className="pp-motion block h-full rounded-full bg-pp-brand-on-dark transition-[width] duration-300 ease-pp" style={{ width: `${percent}%` }} />
        </span>

        <dl className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
          <div className="min-w-0">
            <dt className="text-label-sm opacity-80">
              <Dot className="bg-pp-brand-on-dark" />
              {copy.budgetSpentSoFar}
            </dt>
            <dd className="pp-num text-amount-md">
              {formatNaira(budget.spentKobo)} <span className="text-body-sm font-normal opacity-80">({used}%)</span>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-label-sm opacity-80">
              <Dot className="bg-pp-income" />
              {copy.leftThisPeriod(budget.period)}
            </dt>
            <dd className="pp-num text-amount-md">{formatNaira(Math.max(0, budget.remainingKobo))}</dd>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", calm ? "bg-pp-income-container text-pp-income" : "bg-pp-warning-container text-pp-warning")}>
              {calm ? <CircleCheckBig size={20} strokeWidth={1.75} /> : <TriangleAlert size={20} strokeWidth={1.75} />}
            </span>
            <div className="min-w-0">
              <dt className="text-label-sm opacity-80">{copy.budgetPacingLabel}</dt>
              <dd className="text-label-lg">{over ? copy.budgetOverBy(formatNaira(-budget.remainingKobo)) : calm ? copy.budgetOnComfortable : copy.paceAhead}</dd>
            </div>
          </div>
        </dl>

        <div className="mt-5 space-y-2 border-t border-pp-on-hero/15 pt-4">
          <p id="budget-quick" className="text-label-sm opacity-80">
            {copy.budgetQuickLabel}
          </p>
          <div role="group" aria-labelledby="budget-quick" className="flex flex-wrap gap-2">
            {raises.map((amount) => (
              <Button key={amount} type="button" variant="ghost" disabled={busy} onClick={() => onQuickRaise(budget, amount)} className="pp-num h-12 rounded-full border border-pp-on-hero/30 bg-transparent px-4 text-label-md text-pp-on-hero hover:bg-pp-on-hero/10 hover:text-pp-on-hero active:scale-[0.98]">
                {copy.budgetRaiseTo(formatNaira(amount))}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
