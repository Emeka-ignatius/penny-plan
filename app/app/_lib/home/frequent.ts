import type { LocalEntry } from "@/lib/offline-sync/db";

export interface FrequentEntry {
  type: "EXPENSE" | "INCOME";
  categoryId: string | null;
  amountKobo: number;
  note: string | null;
  count: number;
}

/**
 * The spends this person repeats (the same amount in the same category, like "pure water ₦100"), most repeated
 * first. Built only from their own entries on this phone, so it works offline and never guesses.
 */
export function frequentEntries(entries: LocalEntry[], { limit = 4, minCount = 2 } = {}): FrequentEntry[] {
  const groups = new Map<string, FrequentEntry & { latest: number }>();
  for (const e of entries) {
    if (e.deleted) continue;
    const key = `${e.type}|${e.categoryId ?? ""}|${e.amountKobo}`;
    const at = Date.parse(e.occurredAt);
    const g = groups.get(key);
    if (g) {
      g.count++;
      if (at > g.latest) {
        g.latest = at;
        g.note = e.note || g.note;
      }
    } else groups.set(key, { type: e.type, categoryId: e.categoryId, amountKobo: e.amountKobo, note: e.note, count: 1, latest: at });
  }
  return [...groups.values()]
    .filter((g) => g.count >= minCount)
    .sort((a, b) => b.count - a.count || b.latest - a.latest)
    .slice(0, limit)
    .map(({ latest: _latest, ...rest }) => rest);
}
