"use client";

import { LayoutGrid } from "lucide-react";
import { useMemo } from "react";
import { CategoryTile } from "@/components/category-icons";
import { useCategories } from "@/lib/queries/categories";
import { cn } from "@/lib/utils";
import { useApp } from "../../app-provider";
import { suggestedCategories } from "../../../_lib/add/suggested-categories";

interface Props {
  type: "EXPENSE" | "INCOME";
  selectedId: string | null;
  /** null when the chosen one is tapped again (no category) */
  onPick: (id: string | null, name: string | null) => void;
  onMore: () => void;
}

/** One-tap category tiles: the ones this person uses most, then the usual ones. "More" opens the whole list. */
export function QuickCategories({ type, selectedId, onPick, onMore }: Props) {
  const { copy, diary } = useApp();
  const { list } = useCategories();

  const tiles = useMemo(() => {
    const suggested = suggestedCategories(diary.entries, list, type, 7);
    // A category chosen from "More" must stay visible, so it takes the last place.
    const chosen = selectedId ? list.find((c) => c.id === selectedId && c.kind === type) : undefined;
    return chosen && !suggested.some((c) => c.id === chosen.id) ? [...suggested.slice(0, 6), chosen] : suggested;
  }, [diary.entries, list, type, selectedId]);

  return (
    <section aria-labelledby="add-category" className="space-y-2">
      <h3 id="add-category" className="text-label-md">
        {copy.categoryLabel}
      </h3>
      <ul className="grid grid-cols-4 gap-2" role="list">
        {tiles.map((c) => {
          const selected = c.id === selectedId;
          return (
            <li key={c.id}>
              <button type="button" aria-pressed={selected} onClick={() => (selected ? onPick(null, null) : onPick(c.id, c.name))} className={cn("pp-motion flex min-h-[84px] w-full flex-col items-center justify-center gap-1 rounded-pp-md border p-1.5 text-center text-label-sm transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", selected ? "border-pp-brand bg-pp-brand-container text-pp-on-brand-container dark:border-2 dark:border-pp-selected-border" : "border-pp-outline bg-pp-surface hover:bg-pp-sunken")}>
                <CategoryTile categoryId={c.id} type={type} size={36} />
                <span className="line-clamp-2 leading-tight">{c.name}</span>
              </button>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onMore} className="pp-motion flex min-h-[84px] w-full flex-col items-center justify-center gap-1 rounded-pp-md border border-dashed border-pp-outline-strong bg-pp-surface p-1.5 text-center text-label-sm text-pp-ink-muted transition duration-150 hover:bg-pp-sunken active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
            <LayoutGrid aria-hidden size={22} strokeWidth={1.75} />
            <span>{copy.moreCategories}</span>
          </button>
        </li>
      </ul>
    </section>
  );
}
