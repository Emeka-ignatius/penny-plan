"use client";

import { Penny } from "@/app/app/wrap/wrap-art";
import { Button } from "@/components/ui/button";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { useCopy } from "@/app/app/_lib/use-t";
import { cn } from "@/lib/utils";

/**
 * A debt cleared is a real win, so Penny says so. Shown once per debt (the debt remembers it was shown, on every phone). Plain
 * SVG and one calm transition (`pp-motion` already stands still for anyone who has asked for less movement); nothing blocks.
 */
export function ClearedMoment({ text, big, onClose }: { text: string; big: boolean; onClose: () => void }) {
  const d = useCopy(debtsArea);
  return (
    <section role="status" aria-live="polite" className={cn("pp-motion animate-in fade-in zoom-in-95 flex flex-col items-center gap-3 rounded-pp-xl bg-pp-brand-container p-6 text-center text-pp-on-brand-container duration-300", big && "py-8")}>
      <Penny mood={big ? "wow" : "smile"} left="up" right="up" className={big ? "h-36 w-auto" : "h-28 w-auto"} />
      <p className={cn("text-title-md", big && "text-headline-md")}>{text}</p>
      {big && <p className="text-body-md">{d.allCleared}</p>}
      <Button type="button" size="app" variant="secondary" onClick={onClose}>
        {d.momentDone}
      </Button>
    </section>
  );
}
