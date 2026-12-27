"use client";

import { useEffect, useState } from "react";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { recentEntries, type EntryScope } from "@/lib/offline-sync/outbox";
import { useApp } from "../_components/app-provider";

/**
 * The entries held on this phone (up to 1000, newest first), re-read whenever the diary changes. The scope is required: a personal screen
 * passes "personal" and never sees business money, a business screen passes "business".
 */
export function useLocalEntries(scope: EntryScope, limit = 1000): LocalEntry[] {
  const { diary } = useApp();
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  useEffect(() => {
    if (diary.owner === "ok") void recentEntries(diary.db, limit, scope).then(setEntries);
  }, [diary.db, diary.owner, diary.entries, diary.counts, limit, scope]);
  return entries;
}
