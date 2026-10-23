"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { removeEntry, restoreEntry } from "@/lib/offline-sync/outbox";
import { useApp } from "../app-provider";

/**
 * Deletes an entry and offers a 10-second Undo (DESIGN.md: undo over "are you sure?"). Shared by the entry sheet and
 * the row menu so deleting feels the same everywhere.
 */
export function useRemoveEntry() {
  const { copy, diary, syncAndRefresh } = useApp();
  return useCallback(
    async (id: string) => {
      await removeEntry(diary.db, id);
      await diary.refresh();
      toast(copy.entryRemoved, {
        duration: 10_000,
        action: {
          label: copy.undo,
          onClick: async () => {
            await restoreEntry(diary.db, id);
            await diary.refresh();
            void syncAndRefresh();
          },
        },
      });
      void syncAndRefresh();
    },
    [copy, diary, syncAndRefresh],
  );
}
