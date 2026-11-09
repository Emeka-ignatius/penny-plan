"use client";

import Link from "next/link";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { useCopy } from "@/app/app/_lib/use-t";

/**
 * Shown in place of the category while an entry is part of a debt payment: its category is kept for it, and the way to change
 * the payment is the debt itself. Loaded on its own, only when such an entry is opened.
 */
export default function LinkedToDebt({ debtId }: { debtId: string }) {
  const d = useCopy(debtsArea);
  return (
    <div className="space-y-1 rounded-pp-md bg-muted p-3 text-body-sm">
      <p>{d.partOfDebt}</p>
      <Link href={`/app/budgets/debts?debt=${encodeURIComponent(debtId)}`} className="inline-flex min-h-touch items-center text-label-md text-pp-brand">
        {d.openDebt}
      </Link>
    </div>
  );
}
