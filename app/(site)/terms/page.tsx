import type { Metadata } from "next";
import { LegalPage } from "@/components/pages/legal-page";

export const metadata: Metadata = { title: "Terms of Service", description: "The agreement between you and PennyPlan, in plain language.", alternates: { canonical: "/terms" } };
export const dynamic = "force-static";

export default function TermsPage() {
  return <LegalPage file="PennyPlan Terms of Service.md" />;
}
