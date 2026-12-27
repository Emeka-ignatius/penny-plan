"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchDebts } from "@/lib/queries/debts";
import { listEntries, listEntryChanges } from "@/lib/queries/entries";
import { sendDebtsViaProxy, sendViaProxy } from "@/lib/offline-sync/api";
import { getDb } from "@/lib/offline-sync/db";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { mergeServerDebts, snapshotSynced } from "@/lib/offline-sync/debts-server";
import { mergeServerEntries } from "@/lib/offline-sync/hydrate";
import { outboxCounts, recentEntries, unsyncedCount, type OutboxCounts } from "@/lib/offline-sync/outbox";
import { bindOwner, clearLocalData, switchOwner } from "@/lib/offline-sync/owner";
import { pullChanges } from "@/lib/offline-sync/pull";
import { syncOutbox, type SyncOutcome } from "@/lib/offline-sync/sync";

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
    const [list, c] = await Promise.all([recentEntries(db, 30, "personal"), outboxCounts(db)]);
    setEntries(list);
    setCounts(c);
  }, [db]);

  const runSync = useCallback(async (): Promise<SyncOutcome | undefined> => {
    if (!ownerOk.current) return undefined;
    setSync("syncing");
    // Debts go first, inside the same sync: a repayment is an entry that points at a debt.
    const result = await syncOutbox(db, sendViaProxy, sendDebtsViaProxy);
    // Only pull the server's list when nothing of ours was just sent (open, reconnect): after our own save we already have it.
    if (result.state === "nothing") {
      const before = await snapshotSynced(db); // what was already safely sent before we ask, so a debt sent meanwhile is never mistaken for a deleted one
      try {
        // Everything that changed, whatever day it is dated: a WhatsApp receipt for last week must arrive too.
        await pullChanges(db, listEntryChanges);
      } catch {
        try {
          // An API that does not have the changes route yet (the web was released first): at least take the newest.
          await mergeServerEntries(db, (await listEntries({ limit: 50 })).items);
        } catch {
          // no signal for the second call: the first part already worked, and the list refreshes next time
        }
      }
      try {
        const debts = await fetchDebts();
        await mergeServerDebts(db, debts.items, before);
      } catch {
        // same: a new phone fills its debts the next time it can reach the server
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
      // A different account on this phone no longer means a question: the other person's unsent work is set aside for them
      // and this person's own is handed back. The screen asking what to do is only the fallback if that cannot be done.
      let result = await bindOwner(db, userId);
      if (result === "mismatch") {
        try {
          result = await switchOwner(db, userId);
        } catch {
          result = "mismatch";
        }
      }
      if (cancelled) return;
      ownerOk.current = result === "ok";
      if (result === "mismatch") setUnsentFromOther(await unsyncedCount(db));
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
