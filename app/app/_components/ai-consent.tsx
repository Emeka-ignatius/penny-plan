"use client";

import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useConsents, useSetConsent } from "@/lib/queries/consents";
import { useApp } from "./app-provider";

/**
 * Asks, once, before anything is sent to an AI service (voice or a question). Returns `ensure()`: it resolves true at
 * once if the person has already agreed, otherwise shows the dialog and resolves with their answer. Render `dialog`
 * somewhere in the screen. The answer is recorded on the server, so it can be changed later in settings.
 */
export function useAiConsent() {
  const { copy } = useApp();
  const consents = useConsents();
  const setConsent = useSetConsent();
  const [open, setOpen] = useState(false);
  const resolver = useRef<((agreed: boolean) => void) | null>(null);

  const ensure = useCallback(async (): Promise<boolean> => {
    // The list may not have arrived yet: wait for it rather than asking someone who already said yes.
    const current = consents.data ?? (await consents.refetch()).data;
    if (current?.find((c) => c.purpose === "AI_PROCESSING")?.granted) return true;
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setOpen(true);
    });
  }, [consents]);

  const settle = useCallback((agreed: boolean) => {
    setOpen(false);
    resolver.current?.(agreed);
    resolver.current = null;
  }, []);

  const allow = async () => {
    try {
      await setConsent.mutateAsync({ purpose: "AI_PROCESSING", granted: true });
      settle(true);
    } catch {
      settle(false); // could not be recorded (no signal): do not send anything
    }
  };

  const dialog = (
    <Dialog open={open} onOpenChange={(next) => !next && settle(false)}>
      <DialogContent className="max-w-[400px] rounded-pp-xl">
        <DialogHeader className="text-left">
          <DialogTitle className="text-headline-md">{copy.consentTitle}</DialogTitle>
          <DialogDescription className="text-body-md">{copy.consentBody}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:flex-col sm:space-x-0">
          <Button type="button" size="app" block loading={setConsent.isPending} onClick={() => void allow()}>
            {copy.consentAllow}
          </Button>
          <Button type="button" variant="ghost" size="app" block onClick={() => settle(false)} disabled={setConsent.isPending}>
            {copy.consentNotNow}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return { ensure, dialog };
}
