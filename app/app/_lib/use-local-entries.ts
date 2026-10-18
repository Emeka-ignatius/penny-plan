"use client";

import { useEffect, useState } from "react";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { recentEntries } from "@/lib/offline-sync/outbox";
import { useApp } from "../_components/app-provider";

/** The entries held on this phone (up to 1000, newest first), re-read whenever the diary changes. */
export function useLocalEntries(limit = 1000): LocalEntry[] {
  const { diary } = useApp();
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  useEffect(() => {
    if (diary.owner === "ok") void recentEntries(diary.db, limit).then(setEntries);
  }, [diary.db, diary.owner, diary.entries, diary.counts, limit]);
  return entries;
}
