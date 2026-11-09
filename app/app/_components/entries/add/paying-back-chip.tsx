"use client";

import { HandCoins } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { useLocalDebts } from "@/app/app/_lib/use-local-debts";
import { useCopy } from "@/app/app/_lib/use-t";

/**
 * "Paying back a debt?", under the Add form, only when there is a debt still to clear. It opens the payment sheet (choose the
 * debt first when there are several), so a repayment is recorded as a payment on the debt instead of as a plain spend.
 */
export default function PayingBackChip() {
  const d = useCopy(debtsArea);
  const router = useRouter();
  const views = useLocalDebts();
  if (!views?.some((v) => v.figures.status === "OPEN")) return null;
  return (
    <Button type="button" variant="ghost" size="app" block className="gap-2" onClick={() => router.replace("/app/budgets/debts?pay=pick")}>
      <HandCoins aria-hidden strokeWidth={1.75} />
      {d.payingBackChip}
    </Button>
  );
}
