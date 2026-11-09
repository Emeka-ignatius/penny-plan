"use client";

import { HandCoins } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { formatNaira } from "@/lib/money";
import { nairaParam, offerFor, type DebtHint } from "@/app/app/_lib/debt-hint";
import { useLocalDebts } from "@/app/app/_lib/use-local-debts";
import { useCopy } from "@/app/app/_lib/use-t";

/**
 * Under the Add sheet when typed words sound like a debt: "paid Tunde 20k" offers to record a payment on Tunde's debt, "I owe Ada
 * 50k" offers to add a debt (borrowing is not spending). Nothing is saved here; the buttons open the debt screens with the amount
 * and name already filled in. "No, log it as spending" is always there for the person who meant something else.
 * In its own chunk, so the Add sheet does not carry the debt words.
 */
export default function DebtOffer({ hint, onNotDebt }: { hint: DebtHint; onNotDebt: () => void }) {
  const d = useCopy(debtsArea);
  const router = useRouter();
  const views = useLocalDebts();
  if (!views) return null;
  const offer = offerFor(hint, views);
  if (!offer) return null;

  const go = (query: string) => router.replace(`/app/budgets/debts?${query}`);
  const amount = formatNaira(offer.amountKobo);
  const { text, cta, open } =
    offer.kind === "pay"
      ? { text: d.offerPay(offer.name, amount), cta: d.offerPayCta, open: () => go(`pay=${encodeURIComponent(offer.debtId)}&amount=${nairaParam(offer.amountKobo)}`) }
      : offer.kind === "pay-pick"
        ? { text: d.offerPick(amount), cta: d.offerPickCta, open: () => go(`pay=pick&amount=${nairaParam(offer.amountKobo)}`) }
        : offer.kind === "exists"
          ? { text: d.offerExists(offer.name, formatNaira(offer.leftKobo)), cta: d.offerExistsCta, open: () => go(`debt=${encodeURIComponent(offer.debtId)}`) }
          : { text: d.offerNew(offer.name, amount), cta: d.offerNewCta, open: () => go(`debt=new&name=${encodeURIComponent(offer.name)}&amount=${nairaParam(offer.amountKobo)}`) };

  return (
    <div role="status" className="space-y-2 rounded-pp-md bg-pp-brand-container p-3 text-body-sm text-pp-on-brand-container">
      <p className="pp-num text-body-md">{text}</p>
      <Button type="button" size="app" block className="gap-2" onClick={open}>
        <HandCoins aria-hidden strokeWidth={1.75} />
        {cta}
      </Button>
      <Button type="button" size="app" variant="ghost" block onClick={onNotDebt}>
        {d.offerNotDebt}
      </Button>
    </div>
  );
}
