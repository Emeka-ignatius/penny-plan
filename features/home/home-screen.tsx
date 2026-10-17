"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { createApiClient } from "@/lib/api";
import { homeCopy } from "@/lib/messages/copy";
import type { Lang } from "@/lib/messages/messages";
import { getDb } from "@/features/offline-sync/db";
import { rejectedItems } from "@/features/offline-sync/outbox";
import { saveProfile, savedProfile, type SavedProfile } from "@/features/offline-sync/owner";
import type { OutboxItem } from "@/features/offline-sync/db";
import { EntryList, NeedsALook } from "./entry-list";
import { QuickEntry } from "./quick-entry";
import { SafeToSpend } from "./safe-to-spend";
import { SyncBanner } from "./sync-banner";
import { useDiary } from "./use-diary";

const api = createApiClient();

export function HomeScreen() {
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await api.GET("/v1/me");
      if (!res.response.ok || !res.data) throw new Error("unavailable");
      return res.data;
    },
    retry: 1,
  });
  // With no signal the profile call fails, so fall back to what this phone remembers.
  const [saved, setSaved] = useState<SavedProfile | null>(null);
  useEffect(() => {
    void savedProfile(getDb()).then(setSaved);
  }, []);
  useEffect(() => {
    if (me.data) void saveProfile(getDb(), { id: me.data.id, name: me.data.name, lang: me.data.language === "PCM" ? "PCM" : "EN" });
  }, [me.data]);
  const lang: Lang = me.data ? (me.data.language === "PCM" ? "PCM" : "EN") : (saved?.lang ?? "EN");
  const name = me.data ? me.data.name : (saved?.name ?? null);
  const copy = homeCopy(lang);
  const diary = useDiary(me.data?.id ?? saved?.ownerId ?? undefined);
  const [rejected, setRejected] = useState<OutboxItem[]>([]);
  const [version, setVersion] = useState(0); // bumps when entries change, so today's number refreshes

  useEffect(() => {
    if (diary.owner === "ok") void rejectedItems(diary.db).then(setRejected);
  }, [diary.db, diary.owner, diary.counts, diary.entries]);

  // One refresh of today's number per change: after the send finishes, not before and after.
  const syncAndRefresh = async () => {
    const result = await diary.runSync();
    setVersion((v) => v + 1);
    return result;
  };

  if (diary.owner === "mismatch") {
    return (
      <main className="mx-auto max-w-xl space-y-4 p-4">
        <h1 className="text-xl font-semibold">{copy.otherPersonTitle}</h1>
        <p>{copy.otherPersonBody(diary.unsentFromOther)}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button asChild className="h-12 text-base">
            <a href="/auth/logout">{copy.otherPersonSignOut}</a>
          </Button>
          <Button variant="outline" className="h-12 text-base" onClick={() => void diary.clearForNewPerson()}>
            {copy.otherPersonClear}
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl space-y-4 p-4 pb-24">
      <h1 className="text-xl font-semibold">{me.data || saved?.ownerId ? copy.hello(name) : " "}</h1>
      <SyncBanner lang={lang} online={diary.online} sync={diary.sync} outcome={diary.outcome} counts={diary.counts} />
      <SafeToSpend lang={lang} refreshKey={version} />
      <QuickEntry db={diary.db} lang={lang} onChanged={diary.refresh} runSync={syncAndRefresh} />
      <NeedsALook items={rejected} db={diary.db} lang={lang} onChanged={diary.refresh} runSync={syncAndRefresh} />
      <EntryList entries={diary.entries} lang={lang} />
    </main>
  );
}
