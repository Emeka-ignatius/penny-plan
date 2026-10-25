"use client";

import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useApp } from "./app-provider";

/** The Edit / Delete menu on an entry row (wide screens only). Loaded separately: a phone never needs it. */
export default function RowMenu({ title, onEdit, onDelete }: { title: string; onEdit: () => void; onDelete: () => void }) {
  const { copy } = useApp();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={`${copy.moreActions}: ${title}`} className="mr-2 flex h-touch w-touch shrink-0 items-center justify-center rounded-lg text-pp-ink-muted opacity-0 hover:bg-pp-surface focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand group-hover:opacity-100 data-[state=open]:opacity-100">
          <EllipsisVertical aria-hidden size={20} strokeWidth={1.75} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuItem onSelect={onEdit} className="h-11 gap-2 text-body-md">
          <Pencil aria-hidden size={18} strokeWidth={1.75} />
          {copy.edit}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onDelete} className="h-11 gap-2 text-body-md text-pp-error focus:text-pp-error">
          <Trash2 aria-hidden size={18} strokeWidth={1.75} />
          {copy.delete}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
