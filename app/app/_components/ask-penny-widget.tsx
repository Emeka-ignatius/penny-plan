"use client";

import { Sparkle } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useApp } from "./app-provider";

// The chat is only loaded the first time someone taps the button.
const AskPennyPanel = dynamic(() => import("./ask-penny-panel").then((m) => m.AskPennyPanel), { ssr: false });

/**
 * Ask Penny from anywhere: a small button that floats over every signed-in screen (above the bottom bar on a phone, in
 * the corner on a wide screen) and opens the same questions as the Insights page. It steps aside on Insights itself and
 * while another sheet or a full-screen ask is open, so it never covers what the person is doing.
 */
export function AskPennyWidget() {
  const { copy, addOpen, entryId, overlayOpen } = useApp();
  const onInsights = usePathname().startsWith("/app/insights"); // Insights already has Ask Penny on the page
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const covered = addOpen || !!entryId || overlayOpen || onInsights;

  return (
    <>
      {!covered && !open && (
        <button
          type="button"
          data-tour="ask-penny"
          onClick={() => {
            setUsed(true);
            setOpen(true);
          }}
          className="pp-motion fixed bottom-[calc(theme(spacing.nav)+env(safe-area-inset-bottom)+16px)] right-4 z-30 flex h-12 items-center gap-2 rounded-full bg-pp-hero px-4 text-label-lg text-pp-on-hero shadow-pp-2 transition duration-150 ease-pp hover:bg-pp-navy active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand focus-visible:ring-offset-2 focus-visible:ring-offset-pp-canvas lg:bottom-6 lg:right-6"
        >
          <Sparkle aria-hidden size={20} strokeWidth={1.75} fill="currentColor" fillOpacity={0.25} className="text-pp-brand-on-dark" />
          {copy.askTitle}
        </button>
      )}
      {used && <AskPennyPanel open={open && !covered} onClose={() => setOpen(false)} />}
    </>
  );
}
