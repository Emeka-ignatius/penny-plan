"use client";

import { CloudOff, TriangleAlert } from "lucide-react";
import { useApp } from "@/app/app/_components/app-provider";
import type { businessCopy } from "@/lib/messages/business-copy";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";
import { BusinessIcon, businessVisual } from "../../_components/business-visuals";
import { categoryName } from "../../_lib/business-category-name";

type Words = typeof businessCopy;

/** What a business entry is called in a list (the artboards' words): the cost's category, or Sale / Money put in / Took out. Search looks in this too. */
export const kindTitle = (b: Words, e: Pick<LocalEntry, "businessKind" | "businessCategory">): string =>
  e.businessKind === "COST" ? categoryName(b, e.businessCategory ?? "OTHER") : e.businessKind === "SALE" ? b.kindSale : e.businessKind === "CAPITAL_IN" ? b.kindCapital : b.kindTakenOut;

/**
 * One business entry as a row, with its kind or cost tile (as the phone app draws it). `look`:
 *  - "home" (B1-BusinessHome): "Jollof rice" over "8 packs · 1:40 pm" (a note "Jollof rice, 8 packs" is split at its comma)
 *  - "activity" (B1-BusinessActivity, B2-BusinessOnlyHome): the whole note over "Sale · 1:40 pm"
 * `channel` is where the money went in or out ("OPay"), shown in small type beside the title. Only a sale is green with "+": money put
 * in is not a sale. Waiting to send shows cloud-off; refused by the server shows the amber "Check this" mark. Tapping opens the change sheet.
 */
export function BusinessEntryLine({ entry, b, when, channel = null, look = "activity", onOpen }: { entry: LocalEntry; b: Words; when: string; channel?: string | null; look?: "home" | "activity"; onOpen: (id: string) => void }) {
  const { rejected, copy } = useApp();
  const refused = !entry.synced && rejected.some((r) => r.entryId === entry.id);
  const sale = entry.businessKind === "SALE";
  const name = kindTitle(b, entry);
  const note = entry.note?.trim() ?? "";
  const comma = note.indexOf(", ");
  const title = !note ? name : look === "home" && comma > 0 ? note.slice(0, comma) : note;
  const detail = !note ? null : look === "home" ? (comma > 0 ? note.slice(comma + 2) : null) : name;
  const amount = formatNaira(entry.amountKobo);
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(entry.id)}
        aria-haspopup="dialog"
        aria-label={`${title}, ${amount}${refused ? `, ${copy.checkThis}` : entry.synced ? "" : `, ${b.waitingToSend}`}`}
        className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand"
      >
        <BusinessIcon visual={businessVisual(entry)} />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-body-md font-semibold">{title}</span>
            {channel && <span className="shrink-0 text-label-sm font-normal text-pp-ink-subtle">{channel}</span>}
          </span>
          <span className="flex items-center gap-1.5 text-body-sm text-pp-ink-muted">
            <span className="pp-num truncate">{[detail, when].filter(Boolean).join(" · ")}</span>
            {refused ? <TriangleAlert aria-hidden size={14} strokeWidth={1.75} className="shrink-0 text-pp-warning" /> : !entry.synced && <CloudOff aria-hidden size={14} strokeWidth={1.75} className="shrink-0 text-pp-warning" />}
          </span>
        </span>
        <span className={cn("pp-num shrink-0 text-label-lg font-semibold", sale ? "text-pp-income" : "text-pp-ink")}>
          {sale ? "+" : ""}
          {amount}
        </span>
      </button>
    </li>
  );
}
