"use client";

import { CloudOff, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { CategoryTile, categoryKeyFromId } from "@/components/category-icons";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatNaira } from "@/lib/money";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { cn } from "@/lib/utils";
import { useApp } from "./app-provider";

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
 * no minus sign); income is green with a plus. An entry still waiting to send shows a small cloud-off mark.
 *
 * The title says what the money was for. A specific category ("Food") leads, with your note beneath. A plain "Other"
 * would say nothing, so then your own words lead and the category follows.
 */
export function EntryRow({ entry, categoryName, onOpen, onDelete }: Props) {
  const { copy } = useApp();
  const key = categoryKeyFromId(entry.categoryId);
  const generic = !categoryName || key === "other_expense" || key === "other_income";
  const fallback = entry.type === "INCOME" ? "Money in" : "Spent";
  const title = generic ? entry.note || entry.counterparty || categoryName || fallback : categoryName;
  const detail = generic ? (categoryName && title !== categoryName ? categoryName : null) : entry.note || entry.counterparty;
  const amount = formatNaira(entry.amountKobo);
  const spoken = `${entry.type === "INCOME" ? "Received" : "Spent"} ${amount}, ${title}${entry.synced ? "" : ", waiting to send"}`;

  return (
    <li className="group flex items-center transition-colors hover:bg-pp-sunken">
      <button type="button" onClick={() => onOpen(entry.id)} aria-label={spoken} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand">
        <CategoryTile categoryId={entry.categoryId} type={entry.type} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-md font-semibold">{title}</span>
          <span className="flex items-center gap-1.5 text-body-sm text-pp-ink-muted">
            <span className="truncate">{[detail, time(entry.occurredAt)].filter(Boolean).join(" · ")}</span>
            {!entry.synced && <CloudOff aria-hidden size={14} strokeWidth={1.75} className="shrink-0 text-pp-warning" />}
          </span>
        </span>
        <span className={cn("pp-num shrink-0 text-amount-md", entry.type === "INCOME" ? "text-pp-income" : "text-pp-ink")}>
          {entry.type === "INCOME" ? "+" : ""}
          {amount}
        </span>
      </button>
      {onDelete ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label={`${copy.moreActions}: ${title}`} className="mr-2 hidden h-touch w-touch shrink-0 items-center justify-center rounded-lg text-pp-ink-muted hover:bg-pp-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand md:flex md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:data-[state=open]:opacity-100">
              <EllipsisVertical aria-hidden size={20} strokeWidth={1.75} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-40">
            <DropdownMenuItem onSelect={() => onOpen(entry.id)} className="h-11 gap-2 text-body-md">
              <Pencil aria-hidden size={18} strokeWidth={1.75} />
              {copy.edit}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onDelete(entry.id)} className="h-11 gap-2 text-body-md text-pp-error focus:text-pp-error">
              <Trash2 aria-hidden size={18} strokeWidth={1.75} />
              {copy.delete}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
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
