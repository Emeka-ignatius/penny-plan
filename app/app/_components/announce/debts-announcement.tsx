"use client";

import { BarChart3, HandCoins, Lock, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { debtsArea } from "@/lib/i18n/areas/debts";
import type { debtsCopy } from "@/lib/messages/debts-copy";
import { useMe } from "@/lib/queries/me";
import { isTourSeen, readDeviceSeen } from "@/lib/tour/tour-logic";
import { cn } from "@/lib/utils";
import { announcementMemory, showAnnouncement } from "../../_lib/announcements";
import { useLocalDebts } from "../../_lib/use-local-debts";
import { useCopy } from "../../_lib/use-t";
import { useApp } from "../app-provider";
import { DebtsArt } from "./debts-art";

type Words = typeof debtsCopy;

/**
 * Tells people, once, that My Debts exists. It waits until the person is settled (set up, past the Home tour, nothing else
 * open), never shows to someone who already has a debt, and holds the app's "overlay" flag while open so a tour cannot start on
 * top of it. A phone gets a bottom sheet, a wide screen a two-column dialog. Loaded on its own: it costs Home nothing until needed.
 */
export default function DebtsAnnouncement() {
  const d = useCopy(debtsArea);
  const { signedIn, needsOnboarding, addOpen, entryId, overlayOpen, holdOverlay, diary } = useApp();
  const me = useMe();
  const views = useLocalDebts();
  const userId = me.data?.id;
  const wide = useMediaQuery("(min-width: 1024px)");
  const memory = useMemo(() => (userId ? announcementMemory("debts", userId) : null), [userId]);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const settled = !!userId && !needsOnboarding && diary.owner === "ok" && isTourSeen("home", me.data?.toursSeen, readDeviceSeen(localStorage, userId));
  const eligible = !dismissed && !!memory && views !== null && showAnnouncement({ signedIn, settled, busy: addOpen || !!entryId || overlayOpen, hasDebts: (views ?? []).length > 0, seen: memory.hidden(localStorage) });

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
              PennyPlan <span className="text-pp-brand">Debts</span>
            </p>
            <DebtsArt className="h-auto w-full" />
          </div>
          <div className="relative p-10">
            <DialogClose aria-label={d.announceClose} className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-pp-sunken text-pp-ink hover:bg-pp-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
              <X aria-hidden size={18} strokeWidth={2} />
            </DialogClose>
            <Body d={d} onClose={close} wide />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open onOpenChange={(next) => !next && close()} shouldScaleBackground={false}>
      <DrawerContent className="max-h-[94dvh] rounded-t-[28px]">
        <div className="relative mx-4 mt-3 overflow-hidden rounded-3xl bg-pp-navy">
          <DebtsArt className="h-auto w-full" />
          <DrawerClose aria-label={d.announceClose} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <X aria-hidden size={18} strokeWidth={2} />
          </DrawerClose>
        </div>
        <div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          <Body d={d} onClose={close} wide={false} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function Body({ d, onClose, wide }: { d: Words; onClose: () => void; wide: boolean }) {
  const Title = wide ? DialogTitle : DrawerTitle;
  const Intro = wide ? DialogDescription : DrawerDescription;
  const steps = [
    [UserPlus, d.announceStep1, d.announceStep1Body],
    [HandCoins, d.announceStep2, d.announceStep2Body],
    [BarChart3, d.announceStep3, d.announceStep3Body],
  ] as const;
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-pp-brand-container px-3 py-1 text-overline uppercase text-pp-on-brand-container">{d.announceBadge}</span>
        <Title className="text-headline-lg">{d.announceTitle}</Title>
        <Intro className="text-body-lg text-pp-ink-muted">{d.announceIntro}</Intro>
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
        {d.announcePrivate}
      </p>
      <div className={cn("flex gap-2", wide ? "flex-row items-center" : "flex-col")}>
        <Link href="/app/budgets/debts?debt=new" onClick={onClose} className={cn(buttonVariants({ size: "app", block: !wide }), "bg-pp-brand text-pp-on-brand")}>
          {d.announceCta}
        </Link>
        <Button type="button" size="app" variant="ghost" onClick={onClose}>
          {d.announceLater}
        </Button>
      </div>
    </div>
  );
}
