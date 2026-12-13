"use client";

import { CloudOff } from "lucide-react";
import type { businessCopy } from "@/lib/messages/business-copy";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";
import { categoryName } from "../../_lib/business-category-name";

type Words = typeof businessCopy;

/** What a business entry is called in a list: the cost's category, or the kind. Search looks in this too. */
export const kindTitle = (b: Words, e: LocalEntry): string =>
  e.businessKind === "COST" ? categoryName(b, e.businessCategory ?? "OTHER") : e.businessKind === "SALE" ? b.kindSale : e.businessKind === "CAPITAL_IN" ? b.kindCapital : b.kindTakenOut;

/** One business entry in a list. Tapping it opens the sheet that changes or deletes it. `when` is what to say beside the note. */
export function BusinessEntryLine({ entry, b, when, onOpen }: { entry: LocalEntry; b: Words; when: string; onOpen: (id: string) => void }) {
  const money = entry.type === "INCOME";
  const title = kindTitle(b, entry);
  const amount = formatNaira(entry.amountKobo);
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(entry.id)}
        aria-haspopup="dialog"
        aria-label={`${title}, ${amount}${entry.synced ? "" : `, ${b.waitingToSend}`}`}
        className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-md font-semibold">{title}</span>
          <span className="flex items-center gap-1.5 text-body-sm text-pp-ink-muted">
            <span className="truncate">{[entry.note, when].filter(Boolean).join(" · ")}</span>
            {!entry.synced && <CloudOff aria-hidden size={14} strokeWidth={1.75} className="shrink-0 text-pp-warning" />}
          </span>
        </span>
        <span className={cn("pp-num shrink-0 text-amount-md", money ? "text-pp-income" : "text-pp-ink")}>
          {money ? "+" : ""}
          {amount}
        </span>
      </button>
    </li>
  );
}
