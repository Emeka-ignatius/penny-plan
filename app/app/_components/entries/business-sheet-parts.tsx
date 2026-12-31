"use client";

import { Calendar, Check, Info, Plus } from "lucide-react";
import type { ReactNode } from "react";
import type { BusinessCategory, BusinessKind } from "@/lib/business/business-fields";
import { businessArea } from "@/lib/i18n/areas/business";
import { cn } from "@/lib/utils";
import { selectedChipClass } from "@/lib/theme/selected";
import { selectedCostTileClass } from "@/lib/theme/selected";
import { dayKey, type When } from "../../_lib/add/when";
import { categoryName } from "../../_lib/business-category-name";
import { useCopy } from "../../_lib/use-t";
import { BusinessIcon, COST_TILE_ORDER, COST_VISUALS } from "../business-visuals";

/** The words of Business mode, as the two business sheets (Add and Change) read them. */
export const useBusinessWords = () => useCopy(businessArea);
type Words = ReturnType<typeof useBusinessWords>;

/** The one line under the tabs that says what each kind of entry is. */
export const hintFor = (b: Words, kind: BusinessKind): string => ({ SALE: b.hintSale, COST: b.hintCost, CAPITAL_IN: b.hintCapital, OWNER_DRAW: b.hintTakenOut })[kind];

/** The button that saves each kind (B1-Add*): "Save sale", "Save cost", "Save money put in", "Save money taken out". */
export const saveLabelFor = (b: Words, kind: BusinessKind): string => ({ SALE: b.saveSale, COST: b.saveCost, CAPITAL_IN: b.savePutIn, OWNER_DRAW: b.saveTookOut })[kind];

/**
 * "What was it for?" (B1-AddCost): the eighteen cost tiles, four to a row, each a 32 px icon square over the name. Picked: a 2 px navy edge on
 * grey (navy block in dark); not picked: a 1 px outline. The square has a fixed size, so a narrow tile never squeezes it. A long name
 * ("Delivery & dispatch") wraps to a second line rather than being cut off; the grid keeps every tile in a row the same height.
 */
export function CostTiles({ value, onPick, missing, b }: { value: BusinessCategory | null; onPick: (category: BusinessCategory) => void; missing: boolean; b: Words }) {
  return (
    <section aria-labelledby="business-cost-for" className="space-y-1.5">
      <h3 id="business-cost-for" className="text-label-md">
        {b.costForLabel}
      </h3>
      <div role="radiogroup" aria-labelledby="business-cost-for" className="grid grid-cols-4 gap-2">
        {COST_TILE_ORDER.map((c) => {
          const selected = value === c;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onPick(c)}
              className={cn(
                "flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-[3px] rounded-pp-md px-0.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand",
                selected ? selectedCostTileClass : cn("border bg-pp-surface hover:bg-pp-sunken", missing ? "border-pp-warning" : "border-pp-outline"),
              )}
            >
              <BusinessIcon visual={COST_VISUALS[c]} size={32} radius="sm" />
              <span className="line-clamp-2 w-full text-balance break-words text-center text-label-sm font-semibold">{categoryName(b, c)}</span>
            </button>
          );
        })}
      </div>
      {missing && (
        <p role="alert" className="text-body-sm text-pp-warning">
          {b.costForProblem}
        </p>
      )}
    </section>
  );
}

/** The blue information note (B1-AddCost, -AddCapital, -AddDraw): the ⓘ, a bold lead, then the words. */
export function InfoNote({ lead, children }: { lead?: string; children: ReactNode }) {
  return (
    <p className="flex items-start gap-2.5 rounded-pp-md bg-pp-info-container px-3 py-2.5 text-body-sm text-pp-ink">
      <Info aria-hidden size={18} strokeWidth={1.75} className="mt-px shrink-0" />
      <span className="min-w-0 flex-1">
        {lead && <span className="font-semibold">{lead} </span>}
        {children}
      </span>
    </p>
  );
}

/** A group of choice chips under a label; the chosen one gets a tick (B1-AddSale "What was sold", "How they paid"). `extra` follows the chips. */
export function ChoiceChips({ id, label, options, selected, onPick, extra }: { id: string; label: string; options: { key: string; label: string }[]; selected: string | null; onPick: (key: string) => void; extra?: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-1.5">
      <h3 id={id} className="text-label-md">
        {label}
      </h3>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.key === selected;
          return (
            <button key={o.key} type="button" aria-pressed={on} onClick={() => onPick(o.key)} className={cn("pp-motion flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-label-md transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", on ? cn("border-transparent", selectedChipClass) : "border-pp-outline bg-pp-surface text-pp-ink hover:bg-pp-sunken")}>
              {on && <Check aria-hidden size={16} strokeWidth={2.5} />}
              {o.label}
            </button>
          );
        })}
        {extra}
      </div>
    </section>
  );
}

/** "+ New item": always there after the item chips, so a list never limits what can be logged. */
export function NewItemChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="pp-motion flex h-10 items-center gap-1.5 rounded-full border border-dashed border-pp-outline-strong px-3.5 text-label-md text-pp-ink transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
      <Plus aria-hidden size={16} strokeWidth={2} />
      {label}
    </button>
  );
}

/** "Today, 2:15 pm · Change": the day row. A real date box lies invisibly over it, so one tap opens the phone's calendar (never a day to come). */
export function WhenRow({ when, onChange, b, now }: { when: When; onChange: (w: When) => void; b: Words; now: Date }) {
  const today = dayKey(now);
  const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const at = now.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
  const picked = when === "today" ? today : when === "yesterday" ? yesterday : when;
  const words = when === "today" ? b.whenToday(at) : when === "yesterday" ? b.whenYesterday(at) : b.whenDay(new Date(`${picked}T12:00:00`).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" }), at);
  return (
    <div className="relative flex h-12 items-center gap-2.5 rounded-pp-md bg-pp-sunken px-3.5 focus-within:ring-2 focus-within:ring-pp-brand">
      <Calendar aria-hidden size={20} strokeWidth={1.75} className="shrink-0 text-pp-ink-muted" />
      <span className="pp-num min-w-0 flex-1 truncate text-label-md font-normal">{words}</span>
      <span aria-hidden className="text-label-md text-pp-brand">
        {b.change}
      </span>
      <input
        type="date"
        aria-label={`${b.whenLabel}: ${words}. ${b.change}`}
        max={today}
        value={picked}
        onChange={(e) => {
          const day = e.target.value;
          if (day) onChange(day === today ? "today" : day === yesterday ? "yesterday" : day);
        }}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
