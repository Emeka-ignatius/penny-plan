"use client";

import { HandCoins } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { formatNaira } from "@/lib/money";
import { nairaParam, offerFor, type DebtHint } from "@/app/app/_lib/debt-hint";
import { useLocalDebts } from "@/app/app/_lib/use-local-debts";
import { useCopy } from "@/app/app/_lib/use-t";

const noteParam = (note: string | null) => (note ? `&note=${encodeURIComponent(note)}` : "");

/** The Add-debt sheet's address for what was typed: the first person, why, by when, and anyone else named in the same message. */
function newDebtQuery(offer: Extract<NonNullable<ReturnType<typeof offerFor>>, { kind: "new" }>): string {
  const more = offer.others.map((o) => ({ name: o.name, amount: nairaParam(o.amountKobo), note: o.note ?? "" }));
  return `debt=new&name=${encodeURIComponent(offer.name)}&amount=${nairaParam(offer.amountKobo)}${noteParam(offer.note)}${offer.dueOn ? `&due=${offer.dueOn}` : ""}${more.length > 0 ? `&more=${encodeURIComponent(JSON.stringify(more))}` : ""}`;
}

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
      ? { text: d.offerPay(offer.name, amount), cta: d.offerPayCta, open: () => go(`pay=${encodeURIComponent(offer.debtId)}&amount=${nairaParam(offer.amountKobo)}${noteParam(offer.note)}`) }
      : offer.kind === "pay-pick"
        ? { text: d.offerPick(amount), cta: d.offerPickCta, open: () => go(`pay=pick&amount=${nairaParam(offer.amountKobo)}${noteParam(offer.note)}`) }
        : offer.kind === "exists"
          ? { text: d.offerExists(offer.name, formatNaira(offer.leftKobo)), cta: d.offerExistsCta, open: () => go(`debt=${encodeURIComponent(offer.debtId)}`) }
          : offer.others.length > 0
            ? { text: d.offerNewMany(offer.others.length + 1), cta: d.offerNewManyCta, open: () => go(newDebtQuery(offer)) }
            : { text: d.offerNew(offer.name, amount), cta: d.offerNewCta, open: () => go(newDebtQuery(offer)) };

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
