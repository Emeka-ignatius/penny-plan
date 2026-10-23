import type { Metadata } from "next";
import { WhatsAppScreen } from "../_components/whatsapp-screen";

export const metadata: Metadata = { title: "WhatsApp | PennyPlan", robots: { index: false } };

export default function WhatsAppPage() {
  return <WhatsAppScreen />;
}
