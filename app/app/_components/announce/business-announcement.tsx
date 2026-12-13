"use client";

import { CircleCheck, Lock, Store, TrendingUp, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { businessArea } from "@/lib/i18n/areas/business";
import type { businessCopy } from "@/lib/messages/business-copy";
import { useBusiness } from "@/lib/queries/business";
import { useMe } from "@/lib/queries/me";
import { isTourSeen, readDeviceSeen } from "@/lib/tour/tour-logic";
import { cn } from "@/lib/utils";
import { announcementMemory, showBusinessAnnouncement } from "../../_lib/announcements";
import { useLocalDebts } from "../../_lib/use-local-debts";
import { useCopy } from "../../_lib/use-t";
import { useApp } from "../app-provider";
import { BusinessArt } from "./business-art";

type Words = typeof businessCopy;

/**
 * Tells people, once, that Business mode exists. Same manners as the debts pop-up: it waits until the person is settled (set up, past
 * the Home tour, nothing else open), holds the app's "overlay" flag while open so a tour cannot start on top of it, and never shows
 * to someone who already has a business (turned on or off) or where the server does not have Business mode. It also never shares a
 * visit with the debts pop-up: if that one is still to come, this waits for the next visit. Loaded on its own, so Home pays nothing
 * for it until it is needed.
 */
export default function BusinessAnnouncement() {
  const b = useCopy(businessArea);
  const { signedIn, needsOnboarding, addOpen, entryId, overlayOpen, holdOverlay, diary } = useApp();
  const me = useMe();
  const business = useBusiness();
  const debts = useLocalDebts();
  const userId = me.data?.id;
  const wide = useMediaQuery("(min-width: 1024px)");
  const memory = useMemo(() => (userId ? announcementMemory("business", userId) : null), [userId]);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  // Whether the debts pop-up was already out of the way when this visit began. Decided once, so closing it now does not bring this one up.
  const [debtsClear, setDebtsClear] = useState<boolean | null>(null);

  useEffect(() => {
    if (debtsClear !== null || !userId || debts === null) return;
    setDebtsClear(debts.length > 0 || announcementMemory("debts", userId).hidden(localStorage));
  }, [debtsClear, userId, debts]);

  const settled = !!userId && !needsOnboarding && diary.owner === "ok" && isTourSeen("home", me.data?.toursSeen, readDeviceSeen(localStorage, userId));
  const eligible =
    !dismissed &&
    !!memory &&
    !!business.data &&
    debtsClear !== null &&
    showBusinessAnnouncement({
      signedIn,
      settled,
      busy: addOpen || !!entryId || overlayOpen,
      available: business.data.available,
      hasBusiness: !!business.data.business,
      debtsClear,
      seen: memory.hidden(localStorage),
    });

  // A short pause so Home has drawn first and the pop-up never appears over a half-loaded screen.
  useEffect(() => {
    if (!eligible || open) return;
    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, [eligible, open]);

  useEffect(() => (open ? holdOverlay() : undefined), [open, holdOverlay]);

  if (!open) return null;

  const close = () => {
    memory?.finish(localStorage);
    setDismissed(true);
    setOpen(false);
  };

  if (wide) {
    return (
      <Dialog open onOpenChange={(next) => !next && close()}>
        <DialogContent className="max-w-[920px] grid-cols-2 gap-0 overflow-hidden rounded-[28px] border-0 p-0 [&>button:last-child]:hidden">
          <div className="flex flex-col justify-center gap-4 bg-pp-navy p-8 text-white">
            <p className="text-title-md font-bold">
              PennyPlan <span className="text-pp-brand">Business</span>
            </p>
            <BusinessArt className="h-auto w-full" />
          </div>
          <div className="relative p-10">
            <DialogClose aria-label={b.announceClose} className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-pp-sunken text-pp-ink hover:bg-pp-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
              <X aria-hidden size={18} strokeWidth={2} />
            </DialogClose>
            <Body b={b} onClose={close} wide />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open onOpenChange={(next) => !next && close()} shouldScaleBackground={false}>
      <DrawerContent className="max-h-[94dvh] rounded-t-[28px]">
        <div className="relative mx-4 mt-3 overflow-hidden rounded-3xl bg-pp-navy">
          <BusinessArt className="h-auto w-full" />
          <DrawerClose aria-label={b.announceClose} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <X aria-hidden size={18} strokeWidth={2} />
          </DrawerClose>
        </div>
        <div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          <Body b={b} onClose={close} wide={false} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function Body({ b, onClose, wide }: { b: Words; onClose: () => void; wide: boolean }) {
  const Title = wide ? DialogTitle : DrawerTitle;
  const Intro = wide ? DialogDescription : DrawerDescription;
  const steps = [
    [Store, b.announceStep1, b.announceStep1Body],
    [TrendingUp, b.announceStep2, b.announceStep2Body],
    [CircleCheck, b.announceStep3, b.announceStep3Body],
  ] as const;
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-pp-brand-container px-3 py-1 text-overline uppercase text-pp-on-brand-container">{b.announceBadge}</span>
        <Title className="text-headline-lg">{b.announceTitle}</Title>
        <Intro className="text-body-lg text-pp-ink-muted">{b.announceIntro}</Intro>
      </div>
      <ul className="space-y-3">
        {steps.map(([Icon, head, text]) => (
          <li key={head} className="flex items-start gap-3">
            <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pp-sunken text-pp-brand">
              <Icon size={20} strokeWidth={1.75} />
            </span>
            <p className="text-body-md text-pp-ink-muted">
              <strong className="font-semibold text-pp-ink">{head}</strong> {text}
            </p>
          </li>
        ))}
      </ul>
      <p className="flex items-start gap-2 text-body-sm text-pp-ink-muted">
        <Lock aria-hidden size={14} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        {b.announcePrivate}
      </p>
      <div className={cn("flex gap-2", wide ? "flex-row items-center" : "flex-col")}>
        <Link href="/app/settings/business" onClick={onClose} className={cn(buttonVariants({ size: "app", block: !wide }), "bg-pp-brand text-pp-on-brand")}>
          {b.announceCta}
        </Link>
        <Button type="button" size="app" variant="ghost" onClick={onClose}>
          {b.announceLater}
        </Button>
      </div>
    </div>
  );
}
