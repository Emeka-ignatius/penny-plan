"use client";

import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/money";
import { homeCopy } from "@/lib/messages/copy";
import { friendlyError, type Lang } from "@/lib/messages/messages";
import type { LocalEntry, OutboxItem, PennyPlanDb } from "@/features/offline-sync/db";
import { editEntry, removeEntry } from "@/features/offline-sync/outbox";

const when = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return d.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
};

const label = (e: LocalEntry) => e.note || e.counterparty || (e.type === "INCOME" ? "Money in" : "Spent");

export function EntryList({ entries, lang }: { entries: LocalEntry[]; lang: Lang }) {
  const copy = homeCopy(lang);
  return (
    <section aria-labelledby="recent-title">
      <h2 id="recent-title" className="mb-2 text-base font-medium">
        {copy.recentTitle}
      </h2>
      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{copy.emptyList}</p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {entries.map((e) => (
            <li key={e.id} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{label(e)}</p>
                <p className="text-xs text-muted-foreground">
                  {when(e.occurredAt)}
                  {!e.synced && " · waiting to send"}
                </p>
              </div>
              <p className={`shrink-0 font-semibold tabular-nums ${e.type === "INCOME" ? "text-emerald-700 dark:text-emerald-400" : ""}`}>
                {e.type === "INCOME" ? "+" : ""}
                {formatNaira(e.amountKobo)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Entries the server could not take. They stay here, never dropped, until the person fixes or removes them. */
export function NeedsALook({
  items,
  db,
  lang,
  onChanged,
  runSync,
}: {
  items: OutboxItem[];
  db: PennyPlanDb;
  lang: Lang;
  onChanged: () => Promise<void> | void;
  runSync: () => Promise<unknown>;
}) {
  const copy = homeCopy(lang);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="look-title" className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/40">
      <h2 id="look-title" className="mb-2 text-base font-medium">
        {copy.needLook(items.length)}
      </h2>
      <ul className="space-y-3">
        {items.map((item) => {
          const message = friendlyError(item.error ?? { code: "BAD_REQUEST" }, lang);
          return (
            <li key={item.seq} className="space-y-2 text-sm">
              <p>
                <span className="font-medium">{formatNaira(item.payload.amountKobo)}</span> · {message.body}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 px-5 text-base"
                  onClick={async () => {
                    await editEntry(db, item.entryId, {});
                    await onChanged();
                    void runSync();
                  }}
                >
                  {copy.tryAgain}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 px-5 text-base"
                  onClick={async () => {
                    await removeEntry(db, item.entryId);
                    await onChanged();
                    void runSync();
                  }}
                >
                  Remove
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
