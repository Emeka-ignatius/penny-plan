"use client";

import { useState } from "react";
import { useWhatsAppLink } from "@/lib/queries/whatsapp";
import { showWhatsappCard, whatsappPromptHidden } from "../../_lib/whatsapp-prompt";
import { PasskeyPrompt } from "./passkey-prompt";
import { WhatsAppPrompt } from "./whatsapp-prompt";

/**
 * The one "set this up" card on Home. Logging by WhatsApp comes first (it is what makes logging effortless) while it is
 * switched on and not yet linked; otherwise the fingerprint card gets its turn. One card at a time, decided once WhatsApp's
 * answer is in, so the card does not swap under someone's thumb.
 */
export function HomePrompts() {
  const link = useWhatsAppLink();
  const [hidden, setHidden] = useState(false);

  if (link.isPending) return null;
  const show = !hidden && !!link.data && showWhatsappCard({ available: link.data.available, linked: link.data.linked, hidden: whatsappPromptHidden(localStorage) });
  return show ? <WhatsAppPrompt linked={link.data!.linked} onHide={() => setHidden(true)} /> : <PasskeyPrompt />;
}
