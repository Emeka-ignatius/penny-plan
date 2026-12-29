"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Gauge } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CategoryTile } from "@/components/category-icons";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { archiveBudget, createBudget, updateBudget } from "@/lib/queries/budgets";
import { friendlyError } from "@/lib/messages/messages";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { keys } from "@/lib/query/keys";
import { cn } from "@/lib/utils";
import { CategoryGrid } from "../../_components/entries/category-grid";
import { AmountField } from "../../_components/entries/entry-fields";
import { useApp } from "../../_components/app-provider";
import { wholeNaira } from "@/app/app/_lib/whole-naira";
import { addToAmountText, daysInPeriod, exists, nairaText, overallFor, plannedInCategories, type Budget, type BudgetPeriod } from "../_lib/budgets";

const QUICK_ADDS = [100_000, 500_000, 1_000_000]; // +₦1,000, +₦5,000, +₦10,000
const ALL = "all";

interface Props {
  /** "new", a budget id, or null when closed */
  target: string | null;
  budgets: readonly Budget[];
  onClose: () => void;
  /** open another budget in the same sheet (used when the one picked is already set) */
  onSwitch: (target: string) => void;
}

/** A category's own tile, or the gauge for "all spending". */
function Tile({ categoryId }: { categoryId: string | null }) {
  return categoryId ? (
    <CategoryTile categoryId={categoryId} type="EXPENSE" />
  ) : (
    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-brand-container text-pp-on-brand-container">
      <Gauge size={22} strokeWidth={1.75} />
    </span>
  );
}

/**
 * Add a budget, or change the amount of one, all on one screen: how often, what it is for, how much. A budget belongs
 * to one category (or all spending) and one period; to change those, remove it and add another. Nothing here asks
 * for a salary, and "all spending" is picked for you when it is free, so the common case is one amount and one tap.
 */
export function BudgetSheet({ target, budgets, onClose, onSwitch }: Props) {
  const { copy, lang } = useApp();
  const queryClient = useQueryClient();
  const editing = target && target !== "new" ? (budgets.find((b) => b.id === target) ?? null) : null;
  const open = target === "new" || !!editing;

  const [period, setPeriod] = useState<BudgetPeriod>("WEEK");
  /** "all", a category id, or null while nothing is chosen yet */
  const [pick, setPick] = useState<string | null>(ALL);
  const [amountText, setAmountText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [saveProblem, setSaveProblem] = useState<{ title: string; body: string } | null>(null);
  const [busy, setBusy] = useState<"save" | "remove" | null>(null);
  /** an amount already typed, kept when the person is moved to change a budget that is already set */
  const carried = useRef<string | null>(null);

  // Start fresh each time the sheet opens: empty for a new budget, the saved values for an existing one.
  useEffect(() => {
    if (!target) return;
    setProblem(null);
    setSaveProblem(null);
    setBusy(null);
    if (editing) {
      setPick(editing.categoryId ?? ALL);
      setPeriod(editing.period);
      setAmountText(carried.current ?? nairaText(editing.amountKobo));
    } else if (target === "new") {
      setPeriod("WEEK");
      setPick(overallFor(budgets, "WEEK") ? null : ALL); // the common case is already chosen for you
      setAmountText("");
    }
    carried.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on opening, not on every refresh of the list
  }, [target, editing?.id]);

  const categoryId = pick === ALL ? null : pick;
  const taken = useMemo(() => new Set(budgets.filter((b) => b.period === period && b.categoryId !== null).map((b) => b.categoryId as string)), [budgets, period]);
  const allTaken = !!overallFor(budgets, period);

  /** A tile that is already set opens that budget to change, and keeps what was typed (nothing is lost, nothing is a dead end). */
  const pickExisting = (categoryOrAll: string) => {
    const existing = budgets.find((b) => b.period === period && b.categoryId === (categoryOrAll === ALL ? null : categoryOrAll));
    if (!existing) return setPick(categoryOrAll);
    carried.current = amountText.trim() ? amountText : null;
    onSwitch(existing.id);
  };

  const changePeriod = (next: BudgetPeriod) => {
    setPeriod(next);
    // a choice that is already taken in the other period is cleared, so nothing can be saved twice
    if (pick !== null && exists(budgets, pick === ALL ? null : pick, next)) setPick(null);
  };

  const parsed = parseNairaInput(amountText);
  const typedKobo = parsed.ok ? parsed.kobo : 0;
  const overall = overallFor(budgets, period);
  const planned = categoryId !== null || editing?.categoryId ? plannedInCategories(budgets, period, { excludeId: editing?.id, adding: typedKobo }) : 0;
  const plannedMore = !!overall && planned > overall.amountKobo && (categoryId !== null || !!editing?.categoryId);

  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.derived });

  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy || pick === null) return;
    if (!parsed.ok) return setProblem({ empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[parsed.reason]);
    setProblem(null);
    setSaveProblem(null);
    setBusy("save");
    try {
      if (editing) await updateBudget(editing.id, parsed.kobo);
      else await createBudget({ categoryId, period, amountKobo: parsed.kobo });
      await refresh();
      toast(copy.budgetSaved, { duration: 4000 });
      onClose();
    } catch (error) {
      // The box stays filled, so nothing the person typed is lost.
      setSaveProblem(friendlyError(error, lang));
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!editing || busy) return;
    const { id, categoryId: cid, period: p, amountKobo } = editing;
    setBusy("remove");
    setSaveProblem(null);
    try {
      await archiveBudget(id);
      await refresh();
      onClose();
      toast(copy.budgetRemoved, {
        duration: 10_000,
        action: {
          label: copy.undo,
          onClick: async () => {
            try {
              await createBudget({ categoryId: cid, period: p, amountKobo });
              await refresh();
            } catch (error) {
              const message = friendlyError(error, lang);
              toast(message.title, { description: message.body });
            }
          },
        },
      });
    } catch (error) {
      setSaveProblem(friendlyError(error, lang));
    } finally {
      setBusy(null);
    }
  }

  const days = daysInPeriod(period);
  const perDay = typedKobo > 0 ? wholeNaira(typedKobo / days) : null;
  const allSelected = pick === ALL;

  return (
    <ResponsiveSheet open={open} onClose={onClose} title={editing ? copy.budgetEditTitle : copy.budgetNewTitle}>
      {open && (
        <form onSubmit={save} className="space-y-4 pt-2">
          {!editing && (
            <div className="space-y-1.5">
              <p id="budget-period-label" className="text-label-md">
                {copy.budgetHowOften}
              </p>
              <ToggleGroup type="single" value={period} onValueChange={(v) => v && changePeriod(v as BudgetPeriod)} aria-labelledby="budget-period-label" className="grid grid-cols-2 gap-2">
                {(["WEEK", "MONTH"] as const).map((p) => (
                  <ToggleGroupItem key={p} value={p} className="h-12 rounded-lg bg-muted text-base font-semibold dark:border dark:border-pp-outline dark:data-[state=on]:border-pp-selected-border data-[state=on]:bg-secondary data-[state=on]:text-secondary-foreground data-[state=on]:ring-2 data-[state=on]:ring-primary">
                    {p === "WEEK" ? copy.budgetEveryWeek : copy.budgetEveryMonth}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-label-md">{copy.budgetAppliesTo}</p>
            {editing ? (
              <div className="flex min-h-touch items-center gap-3 rounded-lg bg-muted px-3 py-2">
                <Tile categoryId={editing.categoryId} />
                <span className="min-w-0 flex-1 truncate text-body-md font-semibold">{editing.categoryName ?? copy.budgetAllSpending}</span>
                <span className="text-body-sm text-muted-foreground">{period === "WEEK" ? copy.budgetEveryWeek : copy.budgetEveryMonth}</span>
              </div>
            ) : (
              <CategoryGrid
                type="EXPENSE"
                topLevelOnly
                selectedId={allSelected ? null : pick}
                markedIds={taken}
                markedNote={copy.budgetAlreadySet}
                onPick={pickExisting}
                leading={
                  <li>
                    <button type="button" aria-pressed={allSelected} onClick={() => pickExisting(ALL)} className={cn("flex min-h-[88px] w-full flex-col items-center justify-center gap-1.5 rounded-pp-md border p-2 text-center text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", allSelected ? "border-pp-brand bg-pp-brand-container text-pp-on-brand-container dark:border-2 dark:border-pp-selected-border" : "border-pp-outline bg-pp-surface hover:bg-pp-sunken")}>
                      <Tile categoryId={null} />
                      <span className="line-clamp-2">{copy.budgetAllSpending}</span>
                      {allTaken && <span className="text-label-sm font-normal text-pp-ink-subtle">{copy.budgetAlreadySet}</span>}
                    </button>
                  </li>
                }
              />
            )}
            {categoryId && !editing && <p className="text-body-sm text-muted-foreground">{copy.budgetIncludesSub}</p>}
            {(categoryId || editing?.categoryId) && <p className="text-body-sm text-muted-foreground">{copy.budgetCountsInTotal}</p>}
          </div>

          <div className="space-y-2">
            <AmountField value={amountText} onChange={setAmountText} problem={problem} label={copy.budgetLimitLabel(period)} autoFocus={!editing && pick !== null} />
            <div role="group" aria-label={copy.budgetAddQuickLabel} className="flex flex-wrap gap-2">
              {QUICK_ADDS.map((add) => (
                <Button key={add} type="button" variant="ghost" onClick={() => setAmountText((t) => addToAmountText(t, add))} className="pp-num h-12 rounded-full bg-muted px-4 text-label-md">
                  {copy.budgetQuickAdd(formatNaira(add))}
                </Button>
              ))}
            </div>
            {perDay !== null && <p className="pp-num text-body-md text-pp-ink-muted">{copy.budgetADay(formatNaira(perDay))}</p>}
            <p className="text-body-sm text-muted-foreground">{copy.budgetNoSalary}</p>
            {plannedMore && overall && (
              <p role="status" className="rounded-lg bg-pp-warning-container p-3 text-body-sm text-pp-ink">
                {copy.budgetPlannedMore(formatNaira(planned), formatNaira(overall.amountKobo))}
              </p>
            )}
          </div>

          {saveProblem && (
            <div role="alert" className="rounded-lg bg-pp-warning-container p-3 text-pp-ink">
              <p className="text-label-md">{saveProblem.title}</p>
              <p className="text-body-sm">{saveProblem.body}</p>
            </div>
          )}

          <div className="sticky bottom-0 -mx-1 grid gap-2 bg-background px-1 pb-1 pt-2">
            {pick === null && <p className="text-center text-body-sm text-muted-foreground">{copy.budgetChooseFirst}</p>}
            <Button size="app" type="submit" block loading={busy === "save"} disabled={busy === "remove" || pick === null}>
              {busy === "save" ? copy.saving : copy.save}
            </Button>
            {editing && (
              <Button size="app" type="button" variant="ghost" block loading={busy === "remove"} disabled={busy === "save"} onClick={() => void remove()}>
                {copy.budgetRemove}
              </Button>
            )}
          </div>
        </form>
      )}
    </ResponsiveSheet>
  );
}
