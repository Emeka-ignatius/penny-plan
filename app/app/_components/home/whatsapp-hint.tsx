"use client";

import Link from "next/link";
import { useWhatsAppLink } from "@/lib/queries/whatsapp";
import { useApp } from "../app-provider";

/**
 * A line under an empty list: "You can also log it by sending a message on WhatsApp", with a link to set it up. It shows
 * only when WhatsApp is switched on for this copy of PennyPlan and nothing is linked yet, and says nothing otherwise.
 */
export function WhatsAppHint() {
  const { copy } = useApp();
  const link = useWhatsAppLink();
  if (!link.data?.available || link.data.linked) return null;
  return (
    <span className="mt-2 block text-body-sm">
      {copy.whatsappHint}{" "}
      <Link href="/app/settings/whatsapp" className="font-semibold text-pp-brand underline underline-offset-2">
        {copy.whatsappHintLink}
      </Link>
    </span>
  );
}
