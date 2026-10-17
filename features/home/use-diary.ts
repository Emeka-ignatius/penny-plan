"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createApiClient } from "@/lib/api";
import { sendViaProxy } from "@/features/offline-sync/api";
import { getDb } from "@/features/offline-sync/db";
import type { LocalEntry } from "@/features/offline-sync/db";
import { mergeServerEntries } from "@/features/offline-sync/hydrate";
import { outboxCounts, recentEntries, type OutboxCounts } from "@/features/offline-sync/outbox";
import { bindOwner, clearLocalData } from "@/features/offline-sync/owner";
import { syncOutbox, type SyncOutcome } from "@/features/offline-sync/sync";

export type SyncState = "idle" | "syncing" | SyncOutcome["state"];
export type OwnerState = "checking" | "ok" | "mismatch";

const RETRY_EVERY_MS = 30_000;

/**
 * The diary on this phone: what to show, what is waiting to send, and when to send it. Entries come from the phone
 * first, so everything works with no signal. Syncing starts on open, when the connection returns, when the tab
 * comes back into view, and every 30 seconds while something is waiting.
 */
export function useDiary(userId: string | undefined) {
  const db = getDb();
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const [counts, setCounts] = useState<OutboxCounts>({ pending: 0, rejected: 0 });
  const [sync, setSync] = useState<SyncState>("idle");
  const [outcome, setOutcome] = useState<SyncOutcome | null>(null);
  const [owner, setOwner] = useState<OwnerState>("checking");
  const [unsentFromOther, setUnsentFromOther] = useState(0);
  const [online, setOnline] = useState(true);
  const ownerOk = useRef(false);

  const refresh = useCallback(async () => {
    if (!ownerOk.current) return;
    const [list, c] = await Promise.all([recentEntries(db, 30), outboxCounts(db)]);
    setEntries(list);
    setCounts(c);
  }, [db]);

  const runSync = useCallback(async (): Promise<SyncOutcome | undefined> => {
    if (!ownerOk.current) return undefined;
    setSync("syncing");
    const result = await syncOutbox(db, sendViaProxy);
    // Only pull the server's list when nothing of ours was just sent (open, reconnect): after our own save we already have it.
    if (result.state === "nothing") {
      try {
        const res = await createApiClient().GET("/v1/entries", { params: { query: { limit: 50 } } });
        if (res.response.ok && res.data) await mergeServerEntries(db, res.data.items);
      } catch {
        // no signal for the second call: the first part already worked, and the list refreshes next time
      }
    }
    setOutcome(result);
    setSync(result.state);
    await refresh();
    return result;
  }, [db, refresh]);

  // Which person's entries are on this phone?
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const result = await bindOwner(db, userId);
      if (cancelled) return;
      ownerOk.current = result === "ok";
      if (result === "mismatch") setUnsentFromOther(await db.outbox.count());
      setOwner(result);
      if (result === "ok") {
        await refresh();
        void runSync();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, db, refresh, runSync]);

  // Connection and visibility
  useEffect(() => {
    setOnline(navigator.onLine);
    const up = () => {
      setOnline(true);
      void runSync();
    };
    const down = () => setOnline(false);
    const visible = () => document.visibilityState === "visible" && void runSync();
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [runSync]);

  // Keep trying while something is waiting
  useEffect(() => {
    if (counts.pending === 0 || !online || sync === "needs-signin") return;
    const timer = setInterval(() => void runSync(), RETRY_EVERY_MS);
    return () => clearInterval(timer);
  }, [counts.pending, online, sync, runSync]);

  /** Only after the person has been told what will be lost. */
  const clearForNewPerson = useCallback(async () => {
    if (!userId) return;
    await clearLocalData(db);
    ownerOk.current = (await bindOwner(db, userId)) === "ok";
    setOwner(ownerOk.current ? "ok" : "mismatch");
    await refresh();
  }, [db, userId, refresh]);

  return { db, entries, counts, sync, outcome, owner, unsentFromOther, online, refresh, runSync, clearForNewPerson };
}
