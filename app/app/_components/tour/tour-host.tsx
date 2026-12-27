"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCopy } from "../../_lib/use-t";
import { tourArea } from "@/lib/i18n/areas/tour";
import { useMe, useSaveToursSeen } from "@/lib/queries/me";
import { isTourSeen, needsSync, readDeviceSeen, rememberSeenOnDevice, tourForPath, unionSeen, type TourId } from "@/lib/tour/tour-logic";
import { useEffectiveUse } from "../../_lib/use-effective-use";
import { useApp } from "../app-provider";

// The tour's screen is only loaded when a tour is about to run, so it costs nothing for everyone who has seen them all.
const TourOverlay = dynamic(() => import("./tour-overlay").then((m) => m.TourOverlay), { ssr: false });

/**
 * Decides WHEN a tour runs. A page's tour starts once, the first time the person opens it (after a short pause so the
 * page can settle), and never while a sheet is open or setup is unfinished. "Seen" is remembered on the account, so
 * switching phones does not repeat it, and on this phone, so it is right even with no signal.
 */
export function TourHost() {
  const tourCopy = useCopy(tourArea);
  const pathname = usePathname();
  const { addOpen, entryId, needsOnboarding, diary, overlayOpen } = useApp();
  const me = useMe();
  const save = useSaveToursSeen();
  const userId = me.data?.id;
  const account = me.data?.toursSeen;
  const [device, setDevice] = useState<string[] | null>(null);
  const [active, setActive] = useState<TourId | null>(null);
  const id = tourForPath(pathname);
  const sent = useRef("");

  useEffect(() => {
    setDevice(userId ? readDeviceSeen(localStorage, userId) : null);
  }, [userId, pathname]);

  // This phone knows of tours the account does not (finished with no signal): tell the account once we can.
  useEffect(() => {
    if (!userId || !device || !diary.online || !needsSync(account, device)) return;
    const next = unionSeen(account, device);
    const key = next.join(",");
    if (sent.current === key) return;
    sent.current = key;
    save.mutate(next); // a failed save is not retried in a loop: this phone still remembers, and the next visit tries again
  }, [userId, device, account, diary.online, save]);

  const blocked = addOpen || !!entryId || needsOnboarding || overlayOpen || diary.owner !== "ok";
  const eligible = !!id && !!userId && device !== null && !isTourSeen(id, account, device) && !blocked;

  useEffect(() => {
    if (!eligible || !id) return;
    const timer = setTimeout(() => setActive(id), 900);
    return () => clearTimeout(timer);
  }, [eligible, id]);

  // Leaving the page ends its tour quietly (it is not marked as seen, so it can still run on a later visit).
  useEffect(() => {
    setActive((a) => (a && a !== id ? null : a));
  }, [id]);

  const finish = useCallback(
    (tour: TourId) => {
      if (!userId) return;
      const next = unionSeen(account, device, [tour]);
      rememberSeenOnDevice(localStorage, userId, next);
      setDevice(next);
      setActive(null);
      if (diary.online) {
        sent.current = next.join(",");
        save.mutate(next); // a failed save is not retried in a loop: this phone still remembers, and the next visit tries again
      }
    },
    [userId, account, device, diary.online, save],
  );
  const giveUp = useCallback(() => setActive(null), []);

  // For a business-only person a plain WhatsApp message goes to the business, so the Home stop that says "send bus 300" is left out.
  const use = useEffectiveUse();
  const steps = useMemo(() => (active ? tourCopy.tours[active].filter((s) => !(use === "business" && active === "home" && s.target === "whatsapp")) : []), [tourCopy, active, use]);

  return active ? <TourOverlay tourId={active} steps={steps} onFinish={finish} onGiveUp={giveUp} /> : null;
}
