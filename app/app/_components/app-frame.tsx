"use client";

import { UsersRound } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/app/app/_components/app-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { SyncBanner } from "@/app/app/_components/sync-banner";
import { TourHost } from "@/app/app/_components/tour/tour-host";
import { AskPennyWidget } from "@/app/app/_components/ask-penny-widget";
import { AppPrimers } from "@/app/app/_components/primer/app-primers";
import { useApp } from "./app-provider";

// The two sheets (and the pickers inside them) are loaded the first time one opens, so every screen starts lighter.
const AddEntrySheet = dynamic(() => import("@/app/app/_components/entries/add-entry-sheet").then((m) => m.AddEntrySheet), { ssr: false });
// Only loaded when a business screen asks for it, so nobody else carries the business words or tiles.
const BusinessAddSheet = dynamic(() => import("@/app/app/_components/entries/business-add-sheet").then((m) => m.BusinessAddSheet), { ssr: false });
const EntrySheet = dynamic(() => import("@/app/app/_components/entries/entry-sheet").then((m) => m.EntrySheet), { ssr: false });
// A business entry is only ever opened from the business screens, so only they load the sheet that changes one.
const BusinessEntrySheet = dynamic(() => import("@/app/app/_components/entries/business-entry-sheet").then((m) => m.BusinessEntrySheet), { ssr: false });

/** The frame around every signed-in screen, plus the sheets that can open over any of them. */
export function AppFrame({ children }: { children: ReactNode }) {
  const { copy, diary, needsOnboarding, addOpen, businessAddOpen, entryId } = useApp();
  // Once a sheet has been wanted it stays mounted, so closing it animates and reopening is instant.
  const [addWanted, setAddWanted] = useState(false);
  const [entryWanted, setEntryWanted] = useState(false);
  const [businessAddWanted, setBusinessAddWanted] = useState(false);
  const [businessEntryWanted, setBusinessEntryWanted] = useState(false);
  useEffect(() => {
    if (addOpen) setAddWanted(true);
  }, [addOpen]);
  useEffect(() => {
    if (businessAddOpen) setBusinessAddWanted(true);
  }, [businessAddOpen]);
  useEffect(() => {
    if (entryId) setEntryWanted(true);
  }, [entryId]);
  const router = useRouter();
  const pathname = usePathname();
  const onBusiness = pathname.startsWith("/app/business");
  useEffect(() => {
    if (entryId && onBusiness) setBusinessEntryWanted(true);
  }, [entryId, onBusiness]);
  const onboarding = pathname.startsWith("/app/onboarding");
  const survey = pathname.startsWith("/app/survey"); // full screen like setup: nothing of the app around it

  // Sheets and toasts render outside this tree, so the PennyPlan theme must also be on <body> for them to match.
  useEffect(() => {
    document.body.classList.add("pp-app");
    return () => document.body.classList.remove("pp-app");
  }, []);

  // First sign-in: set up before the diary. Only once we KNOW setup is unfinished, so an offline open is never blocked.
  useEffect(() => {
    if (needsOnboarding && !onboarding) router.replace("/app/onboarding");
  }, [needsOnboarding, onboarding, router]);

  // Someone else's entries are on this phone: nothing else is shown until the person chooses what to do.
  if (diary.owner === "mismatch") {
    return (
      <main className="pp-app flex min-h-dvh items-center justify-center bg-pp-stage p-4 text-pp-on-hero">
        <section aria-labelledby="other-person-title" className="w-full max-w-[440px] space-y-5 rounded-pp-xl border border-white/10 bg-pp-hero p-6 text-center shadow-pp-2">
          <span aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-pp-stage text-pp-brand-on-dark">
            <UsersRound size={28} strokeWidth={1.75} />
          </span>
          <div className="space-y-2">
            <h1 id="other-person-title" className="font-display text-headline-md">
              {copy.otherPersonTitle}
            </h1>
            <p className="text-body-md text-white/80">{copy.otherPersonBody(diary.unsentFromOther)}</p>
          </div>
          <div className="grid gap-2">
            {/* A plain link: a prefetch of /sign-out would sign the person out without a tap. */}
            <a href="/sign-out" className={buttonVariants({ size: "app", block: true })}>
              {copy.otherPersonSignOut}
            </a>
            <Button size="app" variant="outline" block onClick={() => void diary.clearForNewPerson()} className="border-white/15 bg-transparent text-pp-on-hero hover:bg-white/10">
              {copy.otherPersonClear}
            </Button>
          </div>
          <p className="text-body-sm text-white/60">{copy.otherPersonHelp}</p>
        </section>
      </main>
    );
  }

  // Setup and the survey are their own full-screen flows on the deep blue background, with none of the app's navigation around it.
  if (needsOnboarding && !onboarding) return null;
  if (onboarding || survey) {
    return (
      <>
        <div className="pp-app min-h-dvh bg-pp-stage text-pp-on-hero">
          {/* The same calm strip as the rest of the app: offline, or "sign in again", with the unsent count. Renders nothing when all is well. */}
          <SyncBanner />
          {children}
        </div>
        <Toaster position="bottom-center" visibleToasts={1} offset="24px" toastOptions={{ duration: 4000, classNames: { toast: "!rounded-pp-md !border-0 !bg-pp-navy !p-[14px] !text-body-sm !text-pp-on-navy !shadow-pp-2", actionButton: "!h-9 !rounded-pp-sm !bg-pp-brand-on-dark !px-3 !text-label-md !text-pp-hero" } }} />
      </>
    );
  }

  return (
    <>
      <AppShell banner={<SyncBanner />}>{children}</AppShell>
      {(addWanted || addOpen) && <AddEntrySheet />}
      {(businessAddWanted || businessAddOpen) && <BusinessAddSheet />}
      {(entryWanted || !!entryId) && <EntrySheet />}
      {(businessEntryWanted || (!!entryId && onBusiness)) && <BusinessEntrySheet />}
      <AskPennyWidget />
      <TourHost />
      <AppPrimers />
      <Toaster
        position="bottom-center"
        visibleToasts={1}
        offset="88px"
        mobileOffset={{ bottom: "88px", left: "16px", right: "16px" }}
        toastOptions={{
          duration: 4000,
          classNames: {
            toast: "!rounded-pp-md !border-0 !bg-pp-navy !p-[14px] !text-body-sm !text-pp-on-navy !shadow-pp-2",
            actionButton: "!h-9 !rounded-pp-sm !bg-pp-brand-on-dark !px-3 !text-label-md !text-pp-hero",
          },
        }}
      />
    </>
  );
}
