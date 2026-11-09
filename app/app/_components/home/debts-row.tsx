"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { formatNaira } from "@/lib/money";
import { useApp } from "@/app/app/_components/app-provider";
import { useLocalDebts } from "@/app/app/_lib/use-local-debts";
import { useCopy } from "@/app/app/_lib/use-t";
import { pageSummary } from "@/app/app/budgets/debts/_lib/debt-view";

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

/**
 * One quiet line under today's number. With something still to clear: "Debts: ₦340,000 left". With no debts at all: a calm way in
 * ("Owe someone? Track it here."), so the feature can be found from Home. A link, not a second headline.
 * When part of today's spending went to debts it says so, so a big payment never reads as overspending. Loaded on its own, so
 * Home's first load does not carry it.
 */
export default function DebtsHomeRow() {
  const d = useCopy(debtsArea);
  const { diary } = useApp();
  const views = useLocalDebts();
  if (!views) return null;
  const summary = pageSummary(views);
  if (views.length === 0) {
    return (
      <Link href="/app/budgets/debts?debt=new" className="pp-motion flex min-h-touch items-center justify-between gap-3 rounded-pp-lg border border-dashed border-pp-outline-strong bg-pp-surface px-4 text-body-md transition duration-150 hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
        <span>
          <span className="font-semibold">{d.sectionTitle}</span> <span className="text-pp-ink-muted">· {d.emptyHint}</span>
        </span>
        <ChevronRight aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-pp-ink-muted" />
      </Link>
    );
  }
  if (summary.openCount === 0) return null;
  const toDebtsToday = diary.entries.filter((e) => e.debtId && !e.deleted && e.type === "EXPENSE" && isToday(e.occurredAt)).reduce((sum, e) => sum + e.amountKobo, 0);

  return (
    <div className="space-y-1">
      <Link href="/app/budgets/debts" className="pp-motion flex min-h-touch items-center justify-between gap-3 rounded-pp-lg border border-pp-outline bg-pp-surface px-4 text-body-md transition duration-150 hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
        <span className="pp-num font-semibold">{d.homeLine(formatNaira(summary.remainingKobo))}</span>
        <ChevronRight aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-pp-ink-muted" />
      </Link>
      {toDebtsToday > 0 && <p className="pp-num px-1 text-body-sm text-pp-ink-muted">{d.homeToday(formatNaira(toDebtsToday))}</p>}
    </div>
  );
}
