"use client";

import { useEffect, useState } from "react";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { recentEntries } from "@/lib/offline-sync/outbox";
import { useApp } from "../../_components/app-provider";
import { BUSINESS_READ_LIMIT } from "./business-home";

/**
 * The business entries held on this phone, newest first, re-read whenever the diary changes. `ready` is false until the first read, so
 * the Business home shows a skeleton instead of flashing "log your first sale" at someone who has plenty.
 */
export function useBusinessEntries(): { entries: LocalEntry[]; ready: boolean } {
  const { diary } = useApp();
  const [state, setState] = useState<{ entries: LocalEntry[]; ready: boolean }>({ entries: [], ready: false });
  useEffect(() => {
    if (diary.owner !== "ok") return;
    let live = true;
    void recentEntries(diary.db, BUSINESS_READ_LIMIT, "business").then((entries) => live && setState({ entries, ready: true }));
    return () => {
      live = false;
    };
  }, [diary.db, diary.owner, diary.entries, diary.counts]);
  return state;
}
