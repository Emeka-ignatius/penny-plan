"use client";

import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/money";
import { debtsArea } from "@/lib/i18n/areas/debts";
import type { DebtView } from "@/lib/offline-sync/debts";
import { cn } from "@/lib/utils";
import { useCopy } from "@/app/app/_lib/use-t";
import { clearedDay, dueLabel, paidPercent, shortDay } from "../_lib/debt-view";

/**
 * One person. Tap the name to see the history; the Pay button is its own big button beside it. Open debts show a bar and what is
 * left; cleared and forgiven ones show a quiet one-line summary. No colour is used to scold: the bar is always the brand colour.
 */
export function DebtRow({ view, onOpen, onPay }: { view: DebtView; onOpen: (id: string) => void; onPay: (id: string) => void }) {
  const d = useCopy(debtsArea);
  const { debt, figures } = view;
  const open = figures.status === "OPEN";
  const total = formatNaira(figures.totalKobo);
  const left = formatNaira(figures.remainingKobo);
  const due = open ? dueLabel(debt.dueOn, d) : null;
  const percent = paidPercent(figures.paidKobo, figures.totalKobo);

  const note =
    figures.overpaidKobo > 0
      ? d.overpaidNote(formatNaira(figures.overpaidKobo))
      : figures.status === "CLEARED"
        ? (clearedDay(view) ? d.clearedOn(clearedDay(view) as string) : null)
        : figures.status === "FORGIVEN"
          ? d.forgivenTitle
          : null;

  return (
    <li className="rounded-pp-lg border border-pp-outline bg-pp-surface p-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onOpen(debt.id)}
          aria-label={d.rowAria(debt.personName, left, total)}
          className="pp-motion min-h-touch min-w-0 flex-1 text-left transition duration-150 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand"
        >
          <span className="block truncate text-body-md font-semibold">{debt.personName}</span>
          {open ? (
            <>
              <span className="pp-num block text-body-sm text-pp-ink-muted">{d.rowLeft(left, total)}</span>
              <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={d.progressLabel(percent)} className="mt-2 block h-2 w-full overflow-hidden rounded-full bg-pp-sunken">
                <span className="pp-motion block h-full rounded-full bg-pp-brand transition-[width] duration-300 ease-pp" style={{ width: `${percent}%` }} />
              </span>
            </>
          ) : (
            <span className="pp-num block text-body-sm text-pp-ink-muted">{formatNaira(figures.paidKobo)}</span>
          )}
          {(due || note) && <span className={cn("pp-num mt-1 block text-body-sm", due ? "text-pp-ink" : "text-pp-ink-muted")}>{[due, note].filter(Boolean).join(" · ")}</span>}
          {open && debt.dueOn && !due && <span className="sr-only">{shortDay(debt.dueOn)}</span>}
        </button>
        {open && (
          <Button type="button" size="app" variant="tonal" aria-label={d.payAria(debt.personName)} onClick={() => onPay(debt.id)} className="shrink-0">
            {d.pay}
          </Button>
        )}
      </div>
    </li>
  );
}
