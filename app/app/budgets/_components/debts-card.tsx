"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { formatNaira } from "@/lib/money";
import { useLocalDebts } from "@/app/app/_lib/use-local-debts";
import { useCopy } from "@/app/app/_lib/use-t";
import { pageSummary } from "../debts/_lib/debt-view";

/**
 * "Clear my debts", under the budgets. With no debts it is one calm line and one button; with some, what is left and one tap to
 * open them. Reads the phone's own copy, so it never waits for the network. Loaded on its own so Budgets opens fast.
 */
export function DebtsCard() {
  const d = useCopy(debtsArea);
  const views = useLocalDebts();
  if (views === null) return null;
  const summary = pageSummary(views);

  return (
    <section aria-labelledby="debts-card" className="space-y-2 rounded-pp-lg border border-pp-outline bg-pp-surface p-4">
      <h2 id="debts-card" className="text-title-md">
        {d.sectionTitle}
      </h2>
      {summary.openCount > 0 ? (
        <>
          <p className="pp-num flex flex-wrap items-baseline gap-x-2">
            <span className="text-amount-md">{formatNaira(summary.remainingKobo)}</span>
            <span className="text-body-sm text-pp-ink-muted">
              {d.left} · {d.peopleCount(summary.openCount)}
            </span>
          </p>
          <Link href="/app/budgets/debts" className={buttonVariants({ size: "app", variant: "tonal" })}>
            {d.open}
          </Link>
        </>
      ) : views.length > 0 ? (
        <>
          <p className="text-body-md text-pp-ink-muted">{d.allCleared}</p>
          <Link href="/app/budgets/debts" className={buttonVariants({ size: "app", variant: "tonal" })}>
            {d.open}
          </Link>
        </>
      ) : (
        <>
          <p className="text-body-md text-pp-ink-muted">{d.emptyHint}</p>
          <Link href="/app/budgets/debts?debt=new" className={buttonVariants({ size: "app", variant: "tonal" })}>
            {d.add}
          </Link>
        </>
      )}
    </section>
  );
}
