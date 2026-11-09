import type { Metadata } from "next";
import { WhatsAppScreen } from "../_components/whatsapp-screen";

export const metadata: Metadata = { title: "WhatsApp", robots: { index: false } };

export default function WhatsAppPage() {
  return <WhatsAppScreen />;
}
