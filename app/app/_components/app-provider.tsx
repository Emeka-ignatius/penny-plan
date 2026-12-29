"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMe } from "@/lib/queries/me";
import { AppContext } from "./app-context";
import { keys } from "@/lib/query/keys";
import { homeArea } from "@/lib/i18n/areas/home";
import type { HomeCopy } from "@/lib/messages/copy";
import { isLanguageCode, type LanguageCode } from "@/lib/i18n/languages";
import type { Lang } from "@/lib/messages/messages";
import { getDb, type OutboxItem } from "@/lib/offline-sync/db";
import { rejectedItems } from "@/lib/offline-sync/outbox";
import { saveProfile, savedProfile, type SavedProfile } from "@/lib/offline-sync/owner";
import type { SyncOutcome } from "@/lib/offline-sync/sync";
import { useDiary } from "@/app/app/_lib/use-diary";
import { needsOnboarding } from "@/app/app/_lib/onboarding";
import { useCopy } from "@/app/app/_lib/use-t";
import type { CaptureResponse } from "../_lib/draft";

type Diary = ReturnType<typeof useDiary>;

export interface AppState {
  lang: Lang;
  /** the language the person chose, whichever of the five (`lang` is only the two the older screens know) */
  language: LanguageCode;
  copy: HomeCopy;
  name: string | null;
  signedIn: boolean;
  /** signed in, but has not yet finished first-run setup */
  needsOnboarding: boolean;
  diary: Diary;
  rejected: OutboxItem[];
  syncAndRefresh: () => Promise<SyncOutcome | undefined>;
  addOpen: boolean;
  addSeed: string;
  /** a voice note already read by the API: the Add sheet opens straight on its card */
  addCapture: CaptureResponse | null;
  openAdd: (seed?: string | { capture: CaptureResponse }) => void;
  /** the business Add sheet (Sale / Cost / Capital / Taken out), opened from the business screens */
  businessAddOpen: boolean;
  /** what the business sheet was opened with: words typed in the Home's box, or the mic tapped there (B1-BusinessHome). A count makes each opening new. */
  businessAddSeed: BusinessAddSeed;
  openBusinessAdd: (seed?: { text?: string; speak?: boolean }) => void;
  entryId: string | null;
  openEntry: (id: string) => void;
  closeSheet: () => void;
  /** a full-screen ask is open: the guided tours wait. Call it from an effect; the returned function lets go. */
  overlayOpen: boolean;
  holdOverlay: () => () => void;
}

export interface BusinessAddSeed {
  text: string;
  speak: boolean;
  n: number;
}

export const useApp = () => {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside <AppProvider>");
  return value;
};

/**
 * Everything the signed-in screens share: who this is, their language, the diary on the phone, and which sheet is open.
 * Sheets live in the URL (?sheet=add, ?entry=<id>) so the phone's Back button closes them instead of leaving the app.
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const me = useMe();
  const queryClient = useQueryClient();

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
  const language: LanguageCode = me.data ? (isLanguageCode(me.data.language) ? me.data.language : "EN") : (saved?.lang ?? "EN");
  const copy = useCopy(homeArea, language);
  const diary = useDiary(me.data?.id ?? saved?.ownerId ?? undefined);

  // The name and language are remembered once the phone has been handed to this person (it may have just switched).
  useEffect(() => {
    if (me.data && diary.owner === "ok") void saveProfile(getDb(), { id: me.data.id, name: me.data.name, lang: me.data.language === "PCM" ? "PCM" : "EN" });
  }, [me.data, diary.owner]);

  const [rejected, setRejected] = useState<OutboxItem[]>([]);
  useEffect(() => {
    if (diary.owner === "ok") void rejectedItems(diary.db).then(setRejected);
  }, [diary.db, diary.owner, diary.counts, diary.entries]);

  const syncAndRefresh = useCallback(async () => {
    const result = await diary.runSync();
    // Anything computed from the person's entries (today's allowance, the week, the streak) is now out of date.
    void queryClient.invalidateQueries({ queryKey: keys.derived });
    return result;
  }, [diary, queryClient]);

  const addOpen = params.get("sheet") === "add";
  const businessAddOpen = params.get("sheet") === "business-add";
  const entryId = params.get("entry");
  const [addSeed, setAddSeed] = useState("");
  const [addCapture, setAddCapture] = useState<CaptureResponse | null>(null);
  const pushed = useRef(false);

  const go = useCallback(
    (query: string) => {
      pushed.current = true;
      router.push(`${pathname}?${query}`, { scroll: false });
    },
    [router, pathname],
  );
  const openAdd = useCallback(
    (seed: string | { capture: CaptureResponse } = "") => {
      setAddSeed(typeof seed === "string" ? seed : "");
      setAddCapture(typeof seed === "string" ? null : seed.capture);
      go("sheet=add");
    },
    [go],
  );
  const [businessAddSeed, setBusinessAddSeed] = useState<BusinessAddSeed>({ text: "", speak: false, n: 0 });
  // Also used straight as an onClick, so anything that is not a seed (a click event) opens it plain.
  const openBusinessAdd = useCallback(
    (seed?: { text?: string; speak?: boolean }) => {
      const real = seed && typeof seed === "object" && ("text" in seed || "speak" in seed) ? seed : {};
      setBusinessAddSeed((s) => ({ text: typeof real.text === "string" ? real.text : "", speak: real.speak === true, n: s.n + 1 }));
      go("sheet=business-add");
    },
    [go],
  );
  const openEntry = useCallback((id: string) => go(`entry=${encodeURIComponent(id)}`), [go]);
  const closeSheet = useCallback(() => {
    // Opened from inside the app: go Back so history stays tidy. Opened from a link or reload: just drop the query.
    if (pushed.current) {
      pushed.current = false;
      router.back();
    } else router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  const [overlays, setOverlays] = useState(0);
  const holdOverlay = useCallback(() => {
    setOverlays((n) => n + 1);
    return () => setOverlays((n) => n - 1);
  }, []);

  const value: AppState = {
    lang, language, copy, name, signedIn: !!(me.data || saved?.ownerId), needsOnboarding: needsOnboarding(me.data), diary, rejected, syncAndRefresh,
    addOpen, addSeed, addCapture, openAdd, businessAddOpen, businessAddSeed, openBusinessAdd, entryId, openEntry, closeSheet, overlayOpen: overlays > 0, holdOverlay,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
