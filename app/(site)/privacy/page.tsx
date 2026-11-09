import type { Metadata } from "next";
import { LegalPage } from "@/components/pages/legal-page";

export const metadata: Metadata = { title: "Privacy Policy", description: "What PennyPlan collects, why, who helps us handle it, and the choices you have.", alternates: { canonical: "/privacy" } };
export const dynamic = "force-static";

export default function PrivacyPage() {
  return <LegalPage file="PennyPlan Privacy Policy.md" />;
}
