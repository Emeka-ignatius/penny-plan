import type { LocalEntry } from "@/lib/offline-sync/db";
import { categoryKeyFromId } from "@/components/category-icons";
import { formatNaira } from "@/lib/money";

export interface QuickChip {
  id: string;
  label: string;
  /** the words added to the Penny Bar when tapped. The API's reader understands them (see capture/classify). */
  append: string;
}

/**
 * Words the API's reader is known to understand for each category (checked against its keyword lists). Only these
 * categories get a chip, so a tap always produces a sentence that reads back correctly.
 */
const KEYWORD: Record<string, string> = {
  food: "food",
  transport: "transport",
  transport_bus: "bus",
  transport_keke: "keke",
  transport_okada: "okada",
  airtime_data: "airtime",
  utilities: "light",
  rent: "rent",
  health: "health",
  school_fees: "school",
  ajo_contributions: "ajo",
  money_given_gifts: "gift",
  money_given_family: "family",
  business_stock: "stock",
  shopping: "shopping",
};
const STARTERS = ["food", "transport", "airtime_data"];

const nairaText = (kobo: number) => (kobo % 100 === 0 ? String(kobo / 100) : (kobo / 100).toFixed(2));

/**
 * Shortcuts under the Penny Bar, from this person's own habits: their most repeated amounts, their most used
 * categories, and "yesterday". With no history yet it offers common starter categories instead of inventing numbers.
 */
export function quickChips(entries: LocalEntry[], categoryNames: (id: string) => string | null, { amounts = 2, categories = 2 } = {}): QuickChip[] {
  const live = entries.filter((e) => !e.deleted && e.type === "EXPENSE");

  const amountCounts = new Map<number, number>();
  const categoryCounts = new Map<string, number>();
  for (const e of live) {
    amountCounts.set(e.amountKobo, (amountCounts.get(e.amountKobo) ?? 0) + 1);
    const key = categoryKeyFromId(e.categoryId);
    if (key && KEYWORD[key]) categoryCounts.set(key, (categoryCounts.get(key) ?? 0) + 1);
  }

  const chips: QuickChip[] = [];
  [...amountCounts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || b[0] - a[0])
    .slice(0, amounts)
    .forEach(([kobo]) => chips.push({ id: `amount-${kobo}`, label: formatNaira(kobo), append: nairaText(kobo) }));

  const ranked = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1]).map(([key]) => key);
  const picks = [...ranked, ...STARTERS.filter((s) => !ranked.includes(s))].slice(0, Math.max(categories, ranked.length ? categories : 3));
  for (const key of picks) {
    const name = categoryNames(`cat_${key}`);
    if (name) chips.push({ id: `cat-${key}`, label: name, append: KEYWORD[key] });
  }

  chips.push({ id: "yesterday", label: "Yesterday", append: "yesterday" });
  return chips;
}

/** Adds a chip's words to what is already typed, with one space between and no repeats of the same word. */
export function appendChip(text: string, chip: QuickChip): string {
  const trimmed = text.trimEnd();
  if (trimmed.toLowerCase().split(/\s+/).includes(chip.append.toLowerCase())) return text;
  return trimmed ? `${trimmed} ${chip.append}` : chip.append;
}
