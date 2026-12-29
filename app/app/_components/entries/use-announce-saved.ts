"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useApp } from "@/app/app/_components/app-provider";
import { removeEntry } from "@/lib/offline-sync/outbox";
import { confirmCapture } from "@/lib/queries/capture";

const UNDO_MS = 10_000;

/**
 * After an entry is safe on the phone: tell the person (with a 10-second Undo), send it, then say it is saved. A `label` (the business
 * sheet's "Sale ₦12,500 saved") is kept for both moments.
 * Shared by the Add sheet and the one-tap quick logs so they feel the same.
 */
export function useAnnounceSaved() {
  const { copy, diary, syncAndRefresh } = useApp();
  return useCallback(
    async (entryId: string, { captureId, label }: { captureId?: string | null; label?: string } = {}) => {
      const toastId = `saved-${entryId}`;
      const undo = async () => {
        await removeEntry(diary.db, entryId);
        await diary.refresh();
        toast(copy.entryRemoved, { id: toastId, duration: 2500 });
        void syncAndRefresh();
      };
      const show = (message: string) => toast(message, { id: toastId, duration: UNDO_MS, action: { label: copy.undo, onClick: () => void undo() } });

      show(label ?? copy.savedOnPhone);
      await diary.refresh();
      const outcome = await syncAndRefresh();
      if (outcome?.state === "synced") {
        show(label ?? copy.saved); // a label that names the entry ("Sale ₦12,500 saved") stays true once it is sent
        // Tell the server the draft was right (only when this came from reading typed words).
        if (captureId) void confirmCapture(captureId, entryId).catch(() => undefined);
      }
    },
    [copy, diary, syncAndRefresh],
  );
}
