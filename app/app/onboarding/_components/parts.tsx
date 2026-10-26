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

/** A large tap target the person picks one of (a language, how money comes in). */
export function Tile({ selected, onClick, children, className }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cn("pp-motion relative min-h-[72px] rounded-pp-lg border-2 p-4 text-left transition duration-150 active:scale-[0.98]", FOCUS, selected ? "border-pp-brand-on-dark bg-pp-hero" : "border-white/10 bg-pp-hero", className)}>
      {children}
      {selected && (
        <span aria-hidden className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-pp-brand-on-dark text-pp-hero">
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
