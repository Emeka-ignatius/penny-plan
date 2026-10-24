"use client";

import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { AskPennyChat, useAskPenny } from "@/app/app/insights/_components/ask-penny";
import { useApp } from "./app-provider";

/** The conversation lives here, so it survives closing and reopening the sheet. */
export function AskPennyPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { copy } = useApp();
  const ask = useAskPenny();
  return (
    <ResponsiveSheet open={open} onClose={onClose} title={copy.askTitle} description={copy.askSubtitle}>
      <AskPennyChat ask={ask} onNavigate={onClose} />
    </ResponsiveSheet>
  );
}
