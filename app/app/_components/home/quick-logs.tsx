"use client";

import { useMemo, useState } from "react";
import { CategoryTile } from "@/components/category-icons";
import { useApp } from "@/app/app/_components/app-provider";
import { useCategories } from "@/lib/queries/categories";
import { useAnnounceSaved } from "@/app/app/_components/entries/use-announce-saved";
import { createEntry } from "@/lib/offline-sync/outbox";
import { formatNaira } from "@/lib/money";
import { frequentEntries, type FrequentEntry } from "@/app/app/_lib/home/frequent";

/**
 * One tap logs a spend this person repeats ("pure water ₦100"). Built from their own history, works with no signal,
 * and every tap can be undone for ten seconds.
 */
export function QuickLogs() {
  const { copy, diary } = useApp();
  const { nameOf } = useCategories();
  const announceSaved = useAnnounceSaved();
  const [busy, setBusy] = useState<string | null>(null);
  const items = useMemo(() => frequentEntries(diary.entries), [diary.entries]);
  if (items.length === 0) return null;

  const label = (f: FrequentEntry) => nameOf(f.categoryId) ?? f.note ?? (f.type === "INCOME" ? "Money in" : "Spent");
  const key = (f: FrequentEntry) => `${f.type}|${f.categoryId}|${f.amountKobo}`;

  async function log(f: FrequentEntry) {
    if (busy) return;
    setBusy(key(f));
    try {
      const entry = await createEntry(diary.db, { type: f.type, amountKobo: f.amountKobo, categoryId: f.categoryId, note: f.note });
      void announceSaved(entry.id, { label: copy.quickLogged(label(f), formatNaira(f.amountKobo)) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="quick-logs-title" className="space-y-2">
      <h2 id="quick-logs-title" className="text-overline uppercase text-pp-ink-muted">
        {copy.quickLogsTitle}
      </h2>
      <ul className="grid grid-cols-2 gap-2">
        {items.map((f) => (
          <li key={key(f)}>
            <button type="button" disabled={busy !== null} onClick={() => void log(f)} className="pp-motion flex min-h-16 w-full items-center gap-3 rounded-pp-md border border-pp-outline bg-pp-surface p-3 text-left transition duration-150 ease-pp hover:bg-pp-sunken active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
              <CategoryTile categoryId={f.categoryId} type={f.type} />
              <span className="min-w-0">
                <span className="block truncate text-label-md">{label(f)}</span>
                <span className="pp-num block text-body-sm text-pp-ink-muted">{formatNaira(f.amountKobo)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
