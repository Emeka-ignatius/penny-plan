"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { businessArea } from "@/lib/i18n/areas/business";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffectiveUse } from "../../_lib/use-effective-use";
import { useCopy } from "../../_lib/use-t";
import { finishWhatsappPrompt, snoozeWhatsappPrompt } from "../../_lib/whatsapp-prompt";
import { useApp } from "../app-provider";

/**
 * "Log it on WhatsApp": tells people the feature exists without making them hunt through Settings. It is shown only when
 * WhatsApp is switched on and nothing is linked yet (Home decides, see home-prompts.tsx). "Set it up" opens the WhatsApp
 * page; "Not now" hides the card for two weeks. Once a number is linked it never shows again.
 */
export function WhatsAppPrompt({ linked, onHide }: { linked: boolean; onHide: () => void }) {
  const { copy } = useApp();
  const b = useCopy(businessArea);
  const use = useEffectiveUse();

  useEffect(() => {
    if (linked) finishWhatsappPrompt(localStorage);
  }, [linked]);

  return (
    <section data-tour="whatsapp" aria-labelledby="whatsapp-prompt-title" className="space-y-3 rounded-pp-lg bg-pp-brand-container p-4 text-pp-on-brand-container">
      <div className="flex items-start gap-3">
        <MessageCircle aria-hidden size={28} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        <div className="space-y-1">
          <h2 id="whatsapp-prompt-title" className="text-title-md">
            {copy.whatsappPromptTitle}
          </h2>
          <p className="text-body-md">{use === "business" ? b.ownWhatsAppPrompt : copy.whatsappPromptBody}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/app/settings/whatsapp"
          onClick={() => {
            snoozeWhatsappPrompt(localStorage); // they are going to set it up: do not nag if they come back without finishing
            onHide();
          }}
          className={cn(buttonVariants({ size: "app" }))}
        >
          {copy.whatsappPromptSetUp}
        </Link>
        <Button
          size="app"
          variant="ghost"
          onClick={() => {
            snoozeWhatsappPrompt(localStorage);
            onHide();
          }}
        >
          {copy.whatsappPromptNotNow}
        </Button>
      </div>
    </section>
  );
}
