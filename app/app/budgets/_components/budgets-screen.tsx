"use client";

import { Lightbulb, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { SegmentedControl } from "@/components/segmented-control";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNaira } from "@/lib/money";
import { updateBudget, useBudgetActivity, useBudgets } from "@/lib/queries/budgets";
import { useWeekdayPattern } from "@/lib/queries/insights";
import { friendlyError } from "@/lib/messages/messages";
import { keys } from "@/lib/query/keys";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { OwnMoneyLine } from "../../_components/own-money-line";
import { activityById, countFilters, groupBudgets, matchesFilter, perDayKobo, plannedInCategories, tipFor, usualOn, weekdayNumber, type Budget, type BudgetFilter, type BudgetPeriod } from "../_lib/budgets";
import { useBudgetSheet } from "../_lib/use-budget-sheet";
import { BudgetCard } from "./budget-card";
import { BudgetSummary } from "./budget-summary";
import { HistoryPanel } from "./history-panel";
import { IncomePanel } from "./income-panel";

// The sheet (and the pop-up library behind it) is fetched the first time it is wanted.
const BudgetSheet = dynamic(() => import("./budget-sheet").then((m) => m.BudgetSheet), { ssr: false });
// "Clear my debts" reads the phone's own copy, so it is fetched on its own and never holds Budgets up.
const DebtsCard = dynamic(() => import("./debts-card").then((m) => m.DebtsCard), { ssr: false });

/**
 * The limits a person has set, and how much of each is left. Budgets are worked out by the API from the entries, so
 * this page needs a connection to read or change them; logging itself never does.
 */
export function BudgetsScreen() {
  const { copy, lang } = useApp();
  const budgets = useBudgets();
  const sheet = useBudgetSheet();
  // The sheet is fetched the first time it is wanted; once wanted it stays, so closing it still animates.
  const [sheetWanted, setSheetWanted] = useState(false);
  useEffect(() => {
    if (sheet.value) setSheetWanted(true);
  }, [sheet.value]);
  const [chosen, setChosen] = useState<BudgetPeriod | null>(null);
  const [filter, setFilter] = useState<BudgetFilter>("ALL");
  const all = useMemo(() => budgets.data ?? [], [budgets.data]);

  // Open on the week, unless the person only has monthly limits.
  const period: BudgetPeriod = chosen ?? (all.length > 0 && !all.some((b) => b.period === "WEEK") ? "MONTH" : "WEEK");
  const list = useMemo(() => all.filter((b) => b.period === period), [all, period]);
  const { overall, categories } = useMemo(() => groupBudgets(list), [list]);
  const counts = useMemo(() => countFilters(categories), [categories]);
  const shown = categories.filter((b) => matchesFilter(b, filter));
  const tip = useMemo(() => tipFor(list), [list]);
  const activity = useBudgetActivity();
  const entriesBy = useMemo(() => activityById(activity.data), [activity.data]);

  // Penny's tip can add what a usual day looks like, but only for a budget that needs a look and with enough history.
  const tipBudget = tip && tip.kind !== "steady" ? tip.budget : null;
  const weekdays = useWeekdayPattern("EXPENSE", { categoryId: tipBudget?.categoryId ?? undefined, enabled: !!tipBudget });
  const usualToday = tipBudget ? usualOn(weekdays.data, weekdayNumber()) : null;
  const when = period === "WEEK" ? "week" : "month";

  // One-tap limit changes, with Undo that puts the old amount back.
  const queryClient = useQueryClient();
  const [quickBusy, setQuickBusy] = useState(false);
  const change = async (id: string, amountKobo: number) => {
    await updateBudget(id, amountKobo);
    await queryClient.invalidateQueries({ queryKey: keys.derived });
  };
  async function quickRaise(budget: Budget, amountKobo: number) {
    if (quickBusy) return;
    const before = budget.amountKobo;
    setQuickBusy(true);
    try {
      await change(budget.id, amountKobo);
      toast(copy.budgetRaisedTo(formatNaira(amountKobo)), {
        duration: 10_000,
        action: {
          label: copy.undo,
          onClick: () =>
            void change(budget.id, before).catch((error) => {
              const message = friendlyError(error, lang);
              toast(message.title, { description: message.body });
            }),
        },
      });
    } catch (error) {
      const message = friendlyError(error, lang);
      toast(message.title, { description: message.body });
    } finally {
      setQuickBusy(false);
    }
  }

  const add = (
    <Button type="button" size="app" data-tour="budgets-add" className="shrink-0 gap-2" onClick={() => sheet.open("new")}>
      <Plus aria-hidden strokeWidth={2} />
      {copy.budgetAdd}
    </Button>
  );

  return (
    <main className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-headline-lg">{copy.navBudgets}</h1>
          <p className="text-body-md text-muted-foreground">{copy.budgetsSubtitle}</p>
        </div>
        {all.length > 0 && add}
      </div>

      {budgets.isPending ? (
        <div aria-busy="true" aria-label="Loading" className="space-y-3">
          <Skeleton className="h-56 rounded-pp-xl" />
          <Skeleton className="h-28 rounded-pp-lg" />
          <Skeleton className="h-28 rounded-pp-lg" />
        </div>
      ) : budgets.isError ? (
        <Problem error={budgets.error} lang={lang} onRetry={() => void budgets.refetch()} retrying={budgets.isFetching} />
      ) : all.length === 0 ? (
        <>
          <div data-tour="budgets-main" className="space-y-3 rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center">
            <p className="text-title-md">{copy.budgetsEmptyTitle}</p>
            <p className="text-body-md text-pp-ink-muted">
              {copy.budgetsEmptyBody}
              <OwnMoneyLine />
            </p>
            <p className="text-body-sm text-pp-ink-muted">{copy.budgetNoSalary}</p>
            {add}
          </div>
          <DebtsCard />
        </>
      ) : (
        <>
          <SegmentedControl label="Period" value={period} onChange={(p: BudgetPeriod) => { setChosen(p); setFilter("ALL"); }} options={[["WEEK", copy.periodWeek], ["MONTH", copy.periodMonth]]} />

          {overall[0] ? (
            <div data-tour="budgets-main">
              <BudgetSummary budget={overall[0]} onAdjust={sheet.open} onQuickRaise={(b, amount) => void quickRaise(b, amount)} busy={quickBusy} />
            </div>
          ) : (
            <div data-tour="budgets-main" className="space-y-2 rounded-pp-lg border border-dashed border-pp-outline-strong p-5">
              <p className="text-title-md">{copy.budgetSetOverall(period)}</p>
              <p className="text-body-md text-pp-ink-muted">{copy.budgetSetOverallBody}</p>
              <Button type="button" size="app" variant="tonal" onClick={() => sheet.open("new")}>
                {copy.budgetSetOverall(period)}
              </Button>
            </div>
          )}

          {tip && (
            <aside aria-labelledby="budget-tip" className="flex gap-3 rounded-pp-lg bg-pp-brand-container p-4 text-pp-on-brand-container">
              <Lightbulb aria-hidden size={22} strokeWidth={1.75} className="mt-0.5 shrink-0" />
              <div>
                <h2 id="budget-tip" className="text-label-md">
                  {copy.tipTitle}
                </h2>
                <p className="pp-num text-body-md">
                  {tip.kind === "steady" ? copy.budgetTipSteady : tip.kind === "over" ? copy.budgetTipOver(tip.budget.categoryName ?? copy.budgetAllSpending, formatNaira(-tip.budget.remainingKobo), when) : copy.budgetTipNear(tip.budget.categoryName ?? copy.budgetAllSpending, Math.round(tip.budget.percentUsed), formatNaira(perDayKobo(tip.budget) ?? 0), tip.budget.daysLeft)}
                </p>
                {tipBudget && usualToday !== null && (
                  <p className="pp-num mt-1 text-body-md">{copy.budgetTipWeekday(tipBudget.categoryName, formatNaira(usualToday), copy.weekdayNames[weekdayNumber() - 1], formatNaira(Math.max(0, tipBudget.remainingKobo)))}</p>
                )}
              </div>
            </aside>
          )}

          {/* Right under the summary and tip, where it is seen without scrolling past every category. */}
          <DebtsCard />

          {categories.length > 0 ? (
            <section aria-labelledby="budgets-categories" className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h2 id="budgets-categories" className="text-overline uppercase text-pp-ink-muted">
                  {copy.budgetsCategoryTitle}
                </h2>
                <p className="pp-num text-body-sm text-pp-ink-muted">{copy.budgetPlannedLine(formatNaira(plannedInCategories(list, period)))}</p>
              </div>
              <div role="group" aria-label={copy.budgetsCategoryTitle} className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {([["ALL", copy.budgetFilterAll], ["ON_TRACK", copy.budgetFilterOnTrack], ["LOOK", copy.budgetFilterLook]] as const).map(([value, label]) => (
                  <Button key={value} type="button" variant="ghost" aria-pressed={filter === value} onClick={() => setFilter(value)} className={cn("h-9 shrink-0 rounded-full bg-muted px-3 text-label-md dark:border dark:border-pp-outline", filter === value && "bg-secondary text-secondary-foreground hover:bg-secondary dark:border-pp-selected-border")}>
                    {label} <span className="pp-num ml-1 font-normal">{counts[value]}</span>
                  </Button>
                ))}
              </div>
              {shown.length === 0 ? <p className="rounded-pp-lg border border-dashed border-pp-outline-strong p-5 text-center text-body-md text-pp-ink-muted">{copy.budgetNothingHere}</p> : shown.map((b) => <BudgetCard key={b.id} budget={b} onOpen={sheet.open} entries={entriesBy.get(b.id)?.entryCount} />)}
            </section>
          ) : (
            <p className="rounded-pp-lg border border-dashed border-pp-outline-strong p-5 text-center text-body-md text-pp-ink-muted">{copy.budgetNoneThisPeriod(period)}</p>
          )}

          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            {overall[0] && <HistoryPanel period={period} />}
            <IncomePanel />
          </div>

          <p className="text-center text-body-sm text-pp-ink-subtle">{copy.trustLine}</p>
        </>
      )}

      {(sheetWanted || sheet.value) && <BudgetSheet target={sheet.value} budgets={all} onClose={sheet.close} onSwitch={sheet.switchTo} />}
    </main>
  );
}

/** Reading failed: say what happened and offer one button. Offline is a calm state, not an alarm. */
function Problem({ error, lang, onRetry, retrying }: { error: unknown; lang: "EN" | "PCM"; onRetry: () => void; retrying: boolean }) {
  const { copy } = useApp();
  const message = friendlyError(error, lang);
  return (
    <div role="status" className="space-y-3 rounded-pp-lg border border-pp-outline bg-pp-surface p-5">
      <p className="text-title-md">{message.title}</p>
      <p className="text-body-md text-pp-ink-muted">{message.body}</p>
      <Button type="button" size="app" variant="secondary" loading={retrying} onClick={onRetry}>
        {copy.tryAgain}
      </Button>
    </div>
  );
}
