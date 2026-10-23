import type { CategoryInfo } from "@/lib/queries/categories";

/**
 * The few categories shown as one-tap tiles: the ones this person uses most, then the main categories in the usual
 * order to fill the rest. Everything else is under "More". Only categories of the right kind (spending or money in).
 * Deleted entries do not count toward "most used".
 */
export function suggestedCategories(entries: readonly { categoryId: string | null; type: "EXPENSE" | "INCOME"; deleted: boolean }[], list: readonly CategoryInfo[], type: "EXPENSE" | "INCOME", count = 7): CategoryInfo[] {
  const ofType = list.filter((c) => c.kind === type);
  const known = new Map(ofType.map((c) => [c.id, c]));

  const uses = new Map<string, number>();
  for (const e of entries) if (!e.deleted && e.type === type && e.categoryId && known.has(e.categoryId)) uses.set(e.categoryId, (uses.get(e.categoryId) ?? 0) + 1);

  const mostUsed = [...uses.entries()].sort((a, b) => b[1] - a[1] || ofType.indexOf(known.get(a[0])!) - ofType.indexOf(known.get(b[0])!)).map(([id]) => known.get(id)!);
  const mainOnes = ofType.filter((c) => c.parentId === null);

  const picked: CategoryInfo[] = [];
  for (const c of [...mostUsed, ...mainOnes]) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === c.id)) picked.push(c);
  }
  return picked;
}
