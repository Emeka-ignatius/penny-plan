"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { useT } from "../../_lib/use-t";
import { useApp } from "../app-provider";

export interface PrimerAction {
  label: string;
  onClick: () => void;
  busy?: boolean;
}

/**
 * A full-screen ask, in the style people already know from the big apps: a picture of what they get, a short promise, and
 * two clear buttons within thumb reach. The way out is always there (the small cross, the Back key, Esc) and always
 * works: it simply leaves them as they are and asks again later. Nothing here is hidden or tricks anyone into a tap.
 * While it is open, the guided tours wait their turn.
 */
export function PrimerScreen({ art, title, children, primary, secondary, hint, onClose }: { art: ReactNode; title: string; children: ReactNode; primary: PrimerAction; secondary?: PrimerAction; hint?: string; onClose: () => void }) {
  const { holdOverlay } = useApp();
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => holdOverlay(), [holdOverlay]);

  // The page behind stays still while this is open.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true });
  }, [title]);

  // Esc closes. Tab stays on the buttons (the page behind cannot be used).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const focusable = [...ref.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="primer-title" className="pp-app pp-motion fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-pp-stage text-pp-on-hero duration-200 animate-in fade-in">
      <div className="flex shrink-0 justify-end px-3 pt-3">
        <button type="button" onClick={onClose} aria-label={t("primer.close")} className="grid size-12 place-items-center rounded-full text-white/55 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark">
          <X aria-hidden size={22} strokeWidth={1.75} />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center gap-6 px-6 py-4 text-center">
        <div className="w-full">{art}</div>
        <div className="space-y-3">
          <h1 id="primer-title" className="font-display text-headline-lg lg:text-display-lg">
            {title}
          </h1>
          <div className="text-body-lg text-white/75">{children}</div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[460px] shrink-0 space-y-3 px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-2">
        {secondary && (
          <Button type="button" size="app" block variant="outline" loading={secondary.busy} onClick={secondary.onClick} className="h-14 border-white/20 bg-transparent text-label-lg text-pp-on-hero hover:bg-white/10">
            {secondary.label}
          </Button>
        )}
        <Button type="button" size="app" block data-primary loading={primary.busy} onClick={primary.onClick} className="h-14 text-label-lg">
          {primary.label}
        </Button>
        {hint && <p className="text-center text-body-sm text-white/55">{hint}</p>}
      </div>
    </div>,
    document.body,
  );
}
