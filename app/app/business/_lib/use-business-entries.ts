"use client";

import { useCallback, useEffect, useState } from "react";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { recentEntries } from "@/lib/offline-sync/outbox";
import { useApp } from "../../_components/app-provider";
import { BUSINESS_READ_LIMIT } from "./business-home";

/**
 * The business entries held on this phone, newest first, re-read whenever the diary changes. `ready` is false until the first read, so
 * the Business home shows a skeleton instead of flashing "log your first sale" at someone who has plenty.
 */
export function useBusinessEntries(): { entries: LocalEntry[]; ready: boolean; refresh: () => void } {
  const { diary } = useApp();
  // Bumped after older entries are fetched: that writes to the phone without the diary counting a change.
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const [state, setState] = useState<{ entries: LocalEntry[]; ready: boolean }>({ entries: [], ready: false });
  useEffect(() => {
    if (diary.owner !== "ok") return;
    let live = true;
    void recentEntries(diary.db, BUSINESS_READ_LIMIT, "business").then((entries) => live && setState({ entries, ready: true }));
    return () => {
      live = false;
    };
  }, [diary.db, diary.owner, diary.entries, diary.counts, version]);
  return { ...state, refresh };
}
