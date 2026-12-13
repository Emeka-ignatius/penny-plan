"use client";

import { Check, ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useCopy } from "@/app/app/_lib/use-t";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import { cn } from "@/lib/utils";

export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark";

/** The top of each setup screen: a back button and "2 of 3" with a thin bar. The last screen has neither. */
export function Header({ step, total, onBack }: { step: number; total: number; onBack?: () => void }) {
  const copy = useCopy(onboardingArea);
  return (
    <div className="flex h-12 items-center gap-3">
      {onBack ? (
        <button type="button" onClick={onBack} aria-label={copy.back} className={cn("grid size-12 shrink-0 place-items-center rounded-full border border-white/15 text-white", FOCUS)}>
          <ChevronLeft aria-hidden size={22} strokeWidth={1.75} />
        </button>
      ) : (
        <span className="size-12 shrink-0" aria-hidden />
      )}
      <div className="flex flex-1 gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} aria-label={copy.stepOf(step, total)}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full", i < step ? "bg-pp-brand-on-dark" : "bg-white/15")} />
        ))}
      </div>
      <span className="w-12 shrink-0 text-right text-label-md text-white/70">{copy.stepOf(step, total)}</span>
    </div>
  );
}

/**
 * The bottom of a screen with its main button. On a phone it stays in view while the screen scrolls under it, so Continue is
 * never off screen; on a wide screen it sits in the page as usual.
 */
export function ActionBar({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-20 -mx-4 -mb-6 mt-auto space-y-3 bg-pp-stage px-4 pb-6 pt-3 lg:static lg:mx-0 lg:mb-0 lg:mt-2 lg:bg-transparent lg:px-0 lg:pb-0 lg:pt-0">{children}</div>;
}

/**
 * A large tap target the person picks one of (a language, how money comes in). `compact` is for screens that ask several
 * things at once on a small phone: shorter, with the tick on the corner so it never covers the words.
 */
export function Tile({ selected, onClick, children, className, compact }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string; compact?: boolean }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cn("pp-motion relative rounded-pp-lg border-2 text-left transition duration-150 active:scale-[0.98]", compact ? "min-h-12 px-2 py-2 lg:min-h-[72px] lg:p-4" : "min-h-[72px] p-4", FOCUS, selected ? "border-pp-brand-on-dark bg-pp-hero" : "border-white/10 bg-pp-hero", className)}>
      {children}
      {selected && (
        <span aria-hidden className={cn("absolute grid place-items-center rounded-full bg-pp-brand-on-dark text-pp-hero", compact ? "-right-1.5 -top-1.5 size-5 lg:right-3 lg:top-3 lg:size-6" : "right-3 top-3 size-6")}>
          <Check size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/** A rounded choice the person can switch on and off (a wallet, a bank). */
export function Pill({ selected, onClick, children, className }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cn("pp-motion flex h-12 items-center gap-2 rounded-full border px-5 text-label-lg transition duration-150 active:scale-95", FOCUS, selected ? "border-transparent bg-pp-brand-on-dark text-pp-hero" : "border-white/10 bg-pp-hero text-white", className)}>
      {selected && <Check aria-hidden size={18} strokeWidth={2.5} />}
      {children}
    </button>
  );
}

export function Problem({ text }: { text: string }) {
  return (
    <p role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm text-pp-ink">
      {text}
    </p>
  );
}
