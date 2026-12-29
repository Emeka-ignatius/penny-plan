"use client";

import type { ReactNode } from "react";
import { CategoryTile } from "@/components/category-icons";
import { useCategories } from "@/lib/queries/categories";
import { cn } from "@/lib/utils";

interface Props {
  type: "EXPENSE" | "INCOME";
  selectedId: string | null;
  onPick: (id: string, name: string) => void;
  /** an extra first tile (the budget sheet puts "All spending" here); it renders its own <li> */
  leading?: ReactNode;
  /** keep to the main categories (the ones with no parent) */
  topLevelOnly?: boolean;
  /** categories that carry a short note under the name (the budget sheet marks the ones already set); they stay tappable */
  markedIds?: ReadonlySet<string>;
  markedNote?: string;
}

/** Every category for this kind of entry, icon and name together (colour is never the only signal). */
export function CategoryGrid({ type, selectedId, onPick, leading, topLevelOnly, markedIds, markedNote }: Props) {
  const { list } = useCategories();
  const options = list.filter((c) => c.kind === type && (!topLevelOnly || c.parentId === null));
  return (
    <ul className="grid grid-cols-3 gap-2" role="list">
      {leading}
      {options.map((c) => {
        const selected = c.id === selectedId;
        const marked = markedIds?.has(c.id) ?? false;
        return (
          <li key={c.id}>
            <button type="button" aria-pressed={selected} onClick={() => onPick(c.id, c.name)} className={cn("flex min-h-[88px] w-full flex-col items-center justify-center gap-1.5 rounded-pp-md border p-2 text-center text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", selected ? "border-pp-brand bg-pp-brand-container text-pp-on-brand-container dark:border-2 dark:border-pp-selected-border" : "border-pp-outline bg-pp-surface hover:bg-pp-sunken")}>
              <CategoryTile categoryId={c.id} type={type} />
              <span className="line-clamp-2">{c.name}</span>
              {marked && markedNote && <span className="text-label-sm font-normal text-pp-ink-subtle">{markedNote}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
