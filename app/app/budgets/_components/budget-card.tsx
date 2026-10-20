"use client";

import { CircleCheckBig, Gauge, TriangleAlert } from "lucide-react";
import { CategoryTile } from "@/components/category-icons";
import { formatNaira } from "@/lib/money";
import { paceOf } from "@/app/app/_lib/home/pace";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { barTone, fillPercent, perDayKobo, usedPercent, type Budget } from "../_lib/budgets";

/** One budget: what it is for, how much is left, a bar, and one kind status line. Tap anywhere to change it. */
export function BudgetCard({ budget, onOpen, entries }: { budget: Budget; onOpen: (id: string) => void; entries?: number }) {
  const { copy } = useApp();
  const name = budget.categoryName ?? copy.budgetAllSpending;
  const over = budget.status === "over";
  const percent = fillPercent(budget); // the bar only
  const used = usedPercent(budget); // the words
  const when = budget.period === "WEEK" ? copy.periodWeek : copy.periodMonth;
  const warm = barTone(budget.status) === "warning";
  const pace = paceOf({ amountKobo: budget.amountKobo, remainingKobo: budget.remainingKobo, periodStart: budget.periodStart, periodEnd: budget.periodEnd });
  const perDay = perDayKobo(budget);

  // One line, said kindly: pacing well, a bit ahead, nearly used up (with what a day looks like from here), or over.
  const status = over
    ? copy.budgetOverBy(formatNaira(-budget.remainingKobo))
    : budget.status === "near"
      ? [copy.budgetNear, perDay !== null ? copy.budgetPerDay(formatNaira(perDay), budget.daysLeft) : null].filter(Boolean).join(" · ")
      : pace === "ahead"
        ? copy.paceAhead
        : copy.budgetPacingWell;

  return (
    <button type="button" onClick={() => onOpen(budget.id)} aria-label={copy.budgetEdit(name)} className="pp-motion flex w-full min-h-touch flex-col gap-3 rounded-pp-lg border border-pp-outline bg-pp-surface p-4 text-left transition duration-150 ease-pp hover:bg-pp-sunken active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
      <span className="flex items-center gap-3">
        {budget.categoryId ? (
          <CategoryTile categoryId={budget.categoryId} type="EXPENSE" />
        ) : (
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-brand-container text-pp-on-brand-container">
            <Gauge size={22} strokeWidth={1.75} />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-body-md font-semibold">{name}</span>
            <span className={cn("pp-num shrink-0 rounded-full px-2 py-0.5 text-label-sm", warm ? "bg-pp-warning-container text-pp-warning" : "bg-pp-sunken text-pp-ink-muted")}>{used}%</span>
          </span>
          <span className="block text-body-sm text-pp-ink-muted">{entries ? `${when} · ${copy.budgetEntriesCount(entries)}` : when}</span>
        </span>
        <span className="pp-num shrink-0 text-right">
          <span className={cn("block text-amount-md", over && "text-pp-warning")}>{over ? copy.budgetOverBy(formatNaira(-budget.remainingKobo)) : copy.budgetLeftShort(formatNaira(budget.remainingKobo))}</span>
          <span className="block text-body-sm text-pp-ink-muted">{copy.budgetOf(formatNaira(budget.spentKobo), formatNaira(budget.amountKobo))}</span>
        </span>
      </span>

      <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={copy.budgetUsedPct(used)} className="block h-2 w-full overflow-hidden rounded-full bg-pp-sunken">
        <span className={cn("pp-motion block h-full rounded-full transition-[width] duration-300 ease-pp", warm ? "bg-pp-warning" : "bg-pp-brand")} style={{ width: `${percent}%` }} />
      </span>

      <span className="flex items-center justify-between gap-3 text-body-sm">
        <span className={cn("pp-num flex min-w-0 items-center gap-1.5", warm ? "font-semibold text-pp-warning" : "text-pp-ink-muted")}>
          {warm ? <TriangleAlert aria-hidden size={16} strokeWidth={1.75} className="shrink-0" /> : <CircleCheckBig aria-hidden size={16} strokeWidth={1.75} className="shrink-0 text-pp-income" />}
          <span className="truncate">{status}</span>
        </span>
        <span className="shrink-0 text-label-md text-pp-brand">{copy.budgetAdjust}</span>
      </span>
    </button>
  );
}
