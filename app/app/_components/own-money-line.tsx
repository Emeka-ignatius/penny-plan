"use client";

import { businessArea } from "@/lib/i18n/areas/business";
import { useWhatsAppLink } from "@/lib/queries/whatsapp";
import { useEffectiveUse } from "../_lib/use-effective-use";
import { useCopy } from "../_lib/use-t";

/**
 * Under an empty Personal screen, for someone who uses PennyPlan for their business only: a calm word that their own spending
 * can be tracked too, and how (on WhatsApp a plain message goes to the business, so their own money starts with "me").
 * Everyone else gets nothing.
 */
export function OwnMoneyLine() {
  const b = useCopy(businessArea);
  const use = useEffectiveUse();
  const link = useWhatsAppLink();
  if (use !== "business") return null;
  return <span className="mt-2 block text-body-sm">{link.data?.available ? b.ownEmpty : b.ownEmptyPlain}</span>;
}
