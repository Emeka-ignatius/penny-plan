"use client";

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useConsents, useSetConsent } from "@/lib/queries/consents";

// The question itself (and the dialog library behind it) is fetched only when someone is about to be asked.
const AiConsentDialog = dynamic(() => import("./ai-consent-dialog"), { ssr: false });

/**
 * Asks, once, before anything is sent to an AI service (voice or a question). Returns `ensure()`: it resolves true at
 * once if the person has already agreed, otherwise shows the dialog and resolves with their answer. Render `dialog`
 * somewhere in the screen. The answer is recorded on the server, so it can be changed later in settings.
 */
export function useAiConsent() {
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

  const dialog = open ? <AiConsentDialog busy={setConsent.isPending} onAllow={() => void allow()} onDecline={() => settle(false)} /> : null;

  return { ensure, dialog };
}
