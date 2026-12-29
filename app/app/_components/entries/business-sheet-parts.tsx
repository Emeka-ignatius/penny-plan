"use client";

import { Box, Ellipsis, Megaphone, Package, Receipt, House, Truck, UserCheck, Wrench, Zap, type LucideIcon } from "lucide-react";
import { BUSINESS_CATEGORIES, type BusinessCategory, type BusinessKind } from "@/lib/business/business-fields";
import { businessArea } from "@/lib/i18n/areas/business";
import { cn } from "@/lib/utils";
import { categoryName } from "../../_lib/business-category-name";
import { useCopy } from "../../_lib/use-t";

/** The words of Business mode, as the two business sheets (Add and Change) read them. */
export const useBusinessWords = () => useCopy(businessArea);
type Words = ReturnType<typeof useBusinessWords>;

const CATEGORY_ICON: Record<BusinessCategory, LucideIcon> = {
  STOCK: Package,
  PACKAGING: Box,
  TRANSPORT: Truck,
  RENT: House,
  STAFF: UserCheck,
  UTILITIES: Zap,
  EQUIPMENT: Wrench,
  MARKETING: Megaphone,
  FEES: Receipt,
  OTHER: Ellipsis,
};

/** The one line under the tabs that says what each kind of entry is. */
export const hintFor = (b: Words, kind: BusinessKind): string => ({ SALE: b.hintSale, COST: b.hintCost, CAPITAL_IN: b.hintCapital, OWNER_DRAW: b.hintTakenOut })[kind];

/** "What was it for?": the ten tiles a cost is sorted into. Shared by logging a cost and changing one. */
export function CostTiles({ value, onPick, missing, b }: { value: BusinessCategory | null; onPick: (category: BusinessCategory) => void; missing: boolean; b: Words }) {
  return (
    <section aria-labelledby="business-cost-for" className="space-y-2">
      <h3 id="business-cost-for" className="text-label-md">
        {b.costForLabel}
      </h3>
      <ul className="grid grid-cols-3 gap-2" role="list">
        {BUSINESS_CATEGORIES.map((c) => {
          const Icon = CATEGORY_ICON[c];
          const selected = value === c;
          return (
            <li key={c}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onPick(c)}
                className={cn("flex min-h-[88px] w-full flex-col items-center justify-center gap-1.5 rounded-pp-md border p-2 text-center text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", selected ? "border-pp-brand bg-pp-brand-container text-pp-on-brand-container dark:border-2 dark:border-pp-selected-border" : "border-pp-outline bg-pp-surface hover:bg-pp-sunken")}
              >
                <span aria-hidden className="inline-flex size-10 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink">
                  <Icon size={24} strokeWidth={1.75} />
                </span>
                <span className="line-clamp-2">{categoryName(b, c)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {missing && (
        <p role="alert" className="text-body-sm text-pp-warning">
          {b.costForProblem}
        </p>
      )}
    </section>
  );
}
