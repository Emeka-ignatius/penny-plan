"use client";

import { useEffect, type ReactNode } from "react";
import { AppShell } from "@/app/app/_components/app-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { SyncBanner } from "@/app/app/_components/sync-banner";
import { AddEntrySheet } from "@/app/app/_components/entries/add-entry-sheet";
import { EntrySheet } from "@/app/app/_components/entries/entry-sheet";
import { useApp } from "./app-provider";

/** The frame around every signed-in screen, plus the sheets that can open over any of them. */
export function AppFrame({ children }: { children: ReactNode }) {
  const { copy, diary } = useApp();

  // Sheets and toasts render outside this tree, so the PennyPlan theme must also be on <body> for them to match.
  useEffect(() => {
    document.body.classList.add("pp-app");
    return () => document.body.classList.remove("pp-app");
  }, []);

  // Someone else's entries are on this phone: nothing else is shown until the person chooses what to do.
  if (diary.owner === "mismatch") {
    return (
      <main className="pp-app mx-auto max-w-reading space-y-4 bg-pp-canvas p-4 text-pp-ink">
        <h1 className="text-headline-md">{copy.otherPersonTitle}</h1>
        <p className="text-body-md">{copy.otherPersonBody(diary.unsentFromOther)}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <a href="/auth/logout" className={buttonVariants({ size: "app", block: true })}>
            {copy.otherPersonSignOut}
          </a>
          <Button size="app" variant="secondary" block onClick={() => void diary.clearForNewPerson()}>
            {copy.otherPersonClear}
          </Button>
        </div>
      </main>
    );
  }

  return (
    <>
      <AppShell banner={<SyncBanner />}>{children}</AppShell>
      <AddEntrySheet />
      <EntrySheet />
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
