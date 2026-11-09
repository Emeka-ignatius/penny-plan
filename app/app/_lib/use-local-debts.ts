"use client";

import { useEffect, useState } from "react";
import { listDebts, type DebtView } from "@/lib/offline-sync/debts";
import { useApp } from "../_components/app-provider";

/**
 * The debts held on this phone, with what is left of each worked out from the phone's own entries. Re-read whenever the diary
 * changes (a payment is an entry, so it does), and it never waits for the network: it works the same with no signal.
 *
 * `null` until the phone's copy has been read once, so a screen can tell "still reading" from "no debts" and never flashes an
 * empty state while it loads.
 */
export function useLocalDebts(): DebtView[] | null {
  const { diary } = useApp();
  const [debts, setDebts] = useState<DebtView[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (diary.owner === "ok") {
      void listDebts(diary.db).then((list) => {
        if (!cancelled) setDebts(list);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [diary.db, diary.owner, diary.entries, diary.counts, diary.sync]);
  return debts;
}
