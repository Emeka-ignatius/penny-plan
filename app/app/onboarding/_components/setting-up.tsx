"use client";

import { Check, LoaderCircle, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/app/app/_lib/use-t";
import { businessArea } from "@/lib/i18n/areas/business";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import { cn } from "@/lib/utils";
import { BusinessIcon, COST_VISUALS } from "../../_components/business-visuals";
import { categoryName } from "../../_lib/business-category-name";

/** Each piece rises in on its own (300 ms, DESIGN.md Motion), one after another. Under reduced motion everything is simply there. */
const RISE = "pp-motion animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both";
const TILES = ["STOCK", "PACKAGING", "TRANSPORT", "UTILITIES"] as const;

/**
 * "Getting De-Foodies ready" (B3-SettingUp), between the last question and the first sale: the business home being put together (the
 * business, its places, its cost categories, profit today at ₦0), three steps ticking off, then "You're set. Log your first sale". It is
 * a picture of what was already saved, not a wait: nothing here calls the server, and the button is there after about two seconds (at
 * once under reduced motion). `places` are the names picked on the screen before.
 */
export function SettingUp({ business, name, places, onDone }: { business: string; name: string | null; places: string[]; onDone: () => void }) {
  const copy = useCopy(onboardingArea);
  const b = useCopy(businessArea);
  const steps = [...(places.length > 0 ? [copy.setupPlaces(places.slice(0, 3).join(", "))] : []), copy.setupCategories, copy.setupHome];
  const [done, setDone] = useState(0);
  const count = steps.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setDone(count);
    const timers = Array.from({ length: count }, (_, i) => setTimeout(() => setDone(i + 1), 700 + i * 500));
    return () => timers.forEach(clearTimeout);
  }, [count]);

  const ready = done >= steps.length;
  return (
    <div className="flex flex-1 flex-col gap-5 pt-6 lg:pt-0">
      <div className="space-y-2">
        <h1 className="font-display text-headline-lg lg:text-display-lg">{copy.setupTitle(business, name)}</h1>
        <p className="text-body-lg text-white/80">{copy.setupBody}</p>
      </div>

      <div aria-hidden className="mx-auto flex w-full max-w-[300px] flex-col gap-2.5 rounded-[24px] bg-pp-canvas p-4 text-pp-ink">
        <span className={cn(RISE, "flex h-7 w-fit items-center gap-1.5 rounded-full bg-pp-hero pl-1.5 pr-2.5 text-label-sm font-bold text-pp-on-hero")} style={{ animationDelay: "100ms" }}>
          <span className="grid size-5 place-items-center rounded-full bg-pp-brand-on-dark text-pp-hero">
            <Store size={13} strokeWidth={2.2} />
          </span>
          {business}
        </span>
        {places.length > 0 && (
          <span className="flex flex-wrap gap-2">
            {places.slice(0, 3).map((p, i) => (
              <span key={p} className={cn(RISE, "flex h-[30px] items-center rounded-pp-sm border border-pp-outline bg-pp-surface px-2.5 text-label-sm")} style={{ animationDelay: `${250 + i * 150}ms` }}>
                {p}
              </span>
            ))}
          </span>
        )}
        <span className="grid grid-cols-4 gap-2">
          {TILES.map((c, i) => (
            <span key={c} className={cn(RISE, "flex min-w-0 flex-col items-center gap-1 text-[11px] font-semibold text-pp-ink-muted")} style={{ animationDelay: `${900 + i * 100}ms` }}>
              <BusinessIcon visual={COST_VISUALS[c]} />
              <span className="w-full truncate text-center">{categoryName(b, c)}</span>
            </span>
          ))}
        </span>
        <span className={cn(RISE, "rounded-pp-lg bg-pp-hero p-3 text-pp-on-hero")} style={{ animationDelay: "1300ms" }}>
          <span className="block text-overline uppercase">{b.heroToday}</span>
          <span className="pp-num block text-headline-md">₦0</span>
        </span>
      </div>

      <ul className="space-y-2" aria-live="polite">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2.5 text-body-md">
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", i < done ? "bg-pp-income text-pp-stage" : "text-white/60")}>{i < done ? <Check aria-hidden size={14} strokeWidth={3} /> : <LoaderCircle aria-hidden size={18} className="pp-motion animate-spin" />}</span>
            <span className={i < done ? "text-white" : "text-white/60"}>{s}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto space-y-3 pt-2">
        <Button size="app" block type="button" disabled={!ready} onClick={onDone} className={cn(ready && RISE)}>
          {copy.setupDone}
        </Button>
        <p className="text-center text-body-sm text-white/60">{copy.setupOffline}</p>
      </div>
    </div>
  );
}
