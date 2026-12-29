"use client";

import { CloudOff, TriangleAlert } from "lucide-react";
import dynamic from "next/dynamic";
import { useApp } from "@/app/app/_components/app-provider";
import { CategoryTile, categoryKeyFromId } from "@/components/category-icons";
import { Card } from "@/components/ui/card";
import { useMediaQuery } from "@/hooks/use-media-query";
import { formatNaira } from "@/lib/money";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { cn } from "@/lib/utils";

// The Edit / Delete menu (and the pop-up library behind it) is fetched only on a wide screen, so a phone never pays for it.
const RowMenu = dynamic(() => import("./row-menu"), { ssr: false });

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

interface Props {
  entry: LocalEntry;
  categoryName: string | null;
  onOpen: (id: string) => void;
  /** when given, a row menu (Edit / Delete) shows on wider screens; on a phone a tap opens the entry */
  onDelete?: (id: string) => void;
}

/**
 * DESIGN.md entry row: category tile, title, a quiet sub-line, the amount on the right. Expenses are ink (never red,
 * no minus sign); income is green with a plus. An entry still waiting to send shows a small cloud-off mark; one the server
 * refused shows the amber "Check this" mark instead (DESIGN.md, States: Needs a look), never red.
 *
 * The title says what the money was for. A specific category ("Food") leads, with your note beneath. A plain "Other"
 * would say nothing, so then your own words lead and the category follows.
 */
export function EntryRow({ entry, categoryName, onOpen, onDelete }: Props) {
  const wide = useMediaQuery("(min-width: 768px)");
  const { rejected, copy } = useApp();
  const refused = !entry.synced && rejected.some((r) => r.entryId === entry.id);
  const key = categoryKeyFromId(entry.categoryId);
  const generic = !categoryName || key === "other_expense" || key === "other_income";
  const fallback = entry.type === "INCOME" ? "Money in" : "Spent";
  const title = generic ? entry.note || entry.counterparty || categoryName || fallback : categoryName;
  const detail = generic ? (categoryName && title !== categoryName ? categoryName : null) : entry.note || entry.counterparty;
  const amount = formatNaira(entry.amountKobo);
  const spoken = `${entry.type === "INCOME" ? "Received" : "Spent"} ${amount}, ${title}${refused ? `, ${copy.checkThis}` : entry.synced ? "" : ", waiting to send"}`;

  return (
    <li className="group flex items-center transition-colors hover:bg-pp-sunken">
      <button type="button" onClick={() => onOpen(entry.id)} aria-label={spoken} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand">
        <CategoryTile categoryId={entry.categoryId} type={entry.type} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-md font-semibold">{title}</span>
          <span className="flex items-center gap-1.5 text-body-sm text-pp-ink-muted">
            <span className="truncate">{[detail, time(entry.occurredAt)].filter(Boolean).join(" · ")}</span>
            {refused ? <TriangleAlert aria-hidden size={14} strokeWidth={1.75} className="shrink-0 text-pp-warning" /> : !entry.synced && <CloudOff aria-hidden size={14} strokeWidth={1.75} className="shrink-0 text-pp-warning" />}
          </span>
        </span>
        <span className={cn("pp-num shrink-0 text-amount-md", entry.type === "INCOME" ? "text-pp-income" : "text-pp-ink")}>
          {entry.type === "INCOME" ? "+" : ""}
          {amount}
        </span>
      </button>
      {onDelete && wide ? <RowMenu title={title} onEdit={() => onOpen(entry.id)} onDelete={() => onDelete(entry.id)} /> : null}
    </li>
  );
}

/** A white card holding rows, divided by hairlines. */
export function EntryCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="overflow-hidden rounded-pp-lg shadow-none">
      <ul className="divide-y">{children}</ul>
    </Card>
  );
}
