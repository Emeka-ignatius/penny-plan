"use client";

import { useCopy } from "@/app/app/_lib/use-t";
import { signInArea } from "@/lib/i18n/areas/sign-in";
import { cn } from "@/lib/utils";

/** A small tilted card: the kind of line PennyPlan shows after you log something. Purely a picture, so hidden from screen readers. */
function SpendCard({ label, amount, className, delay }: { label: string; amount: string; className: string; delay: number }) {
  return (
    <div style={{ animationDelay: `${delay}ms` }} className={cn("pp-motion absolute rounded-pp-lg border border-white/10 bg-pp-hero px-4 py-3 shadow-pp-2 duration-500 animate-in fade-in slide-in-from-bottom-3 fill-mode-both", className)}>
      <p className="text-body-sm text-white/60">{label}</p>
      <p className="text-title-md font-bold tabular-nums text-pp-on-hero">{amount}</p>
    </div>
  );
}

/**
 * The three cards from the design: two spends and the "safe to spend today" number, tilted and overlapping, so the page
 * shows what PennyPlan does before anyone reads a word. They settle in once and then stay still (no looping animation).
 */
export function FloatingCards({ large }: { large?: boolean }) {
  const copy = useCopy(signInArea);
  const [bus, airtime] = copy.previewSpends;
  const stack = (
    <div aria-hidden className={cn("relative h-[188px] select-none", !large && "mt-6")}>
      <SpendCard label={bus.label} amount={bus.amount} delay={0} className="left-0 top-7 w-[54%] -rotate-[4deg]" />
      <SpendCard label={airtime.label} amount={airtime.amount} delay={120} className="right-0 top-0 w-[52%] rotate-[3deg]" />
      <div style={{ animationDelay: "240ms" }} className="pp-motion absolute left-[14%] top-[92px] w-[64%] -rotate-[2deg] rounded-pp-xl bg-white px-5 py-4 shadow-pp-3 duration-500 animate-in fade-in slide-in-from-bottom-3 fill-mode-both">
        <p className="text-overline uppercase text-pp-brand">{copy.previewSafeLabel}</p>
        <p className="font-display text-amount-hero tabular-nums text-pp-hero">{copy.previewSafeAmount}</p>
      </div>
    </div>
  );
  if (!large) return stack;
  // Bigger, as one piece: the whole picture is drawn at its usual size and scaled up, so the tilt and overlap stay exactly as designed.
  return (
    <div aria-hidden className="h-[272px] w-full">
      <div className="w-[69%] origin-top-left scale-[1.45]">{stack}</div>
    </div>
  );
}
