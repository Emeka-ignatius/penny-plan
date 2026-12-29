"use client";

import { Check } from "lucide-react";
import { BUSINESS_SELLS, type BusinessSells } from "@/lib/business/business-sells";
import type { businessCopy } from "@/lib/messages/business-copy";
import { selectedChipClass } from "@/lib/theme/selected";
import { cn } from "@/lib/utils";

/**
 * "What you sell" (B2-SetupBusiness, B2-BusinessSettings): one choice of seven, in the artboard's order, names through the copy system.
 * Other is the way out for someone who doesn't see theirs. The chosen chip gets a tick (navy in dark, DESIGN.md).
 */
export function SellsPicker({ value, onPick, b, labelId, missing = false }: { value: BusinessSells | null; onPick: (v: BusinessSells) => void; b: Pick<typeof businessCopy, "sellsNames">; labelId: string; missing?: boolean }) {
  return (
    <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap gap-2">
      {BUSINESS_SELLS.map((v) => {
        const on = value === v;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(v)}
            className={cn(
              "pp-motion flex h-12 items-center gap-1.5 rounded-full border px-4 text-label-md transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand",
              on ? cn("border-transparent", selectedChipClass) : cn("bg-pp-surface text-pp-ink hover:bg-pp-sunken", missing ? "border-pp-warning" : "border-pp-outline"),
            )}
          >
            {on && <Check aria-hidden size={16} strokeWidth={2.5} />}
            {b.sellsNames[v]}
          </button>
        );
      })}
    </div>
  );
}
