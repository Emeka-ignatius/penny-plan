import type { Metadata } from "next";
import { AppPreview } from "@/components/pages/landing/app-preview";
import { FinalCta } from "@/components/pages/landing/final-cta";
import { Hero } from "@/components/pages/landing/hero";
import { LandingFooter } from "@/components/pages/landing/landing-footer";
import { OrganisationsSection } from "@/components/pages/landing/organisations-section";
import { PeaceSection } from "@/components/pages/landing/peace-section";
import { ProblemSection } from "@/components/pages/landing/problem-section";
import { SafeToSpendSection } from "@/components/pages/landing/safe-to-spend-section";
import { TrustSection } from "@/components/pages/landing/trust-section";
import { WaysSection } from "@/components/pages/landing/ways-section";

export const metadata: Metadata = {
  title: "PennyPlan: the money diary that listens",
  description: "Type it, say it in Pidgin, or forward your bank alert. Every naira from your bank, wallet, cash and ajo in one simple diary.",
};

export default function LandingPage() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <Hero />
      <AppPreview />
      <main>
        <ProblemSection />
        <WaysSection />
        <SafeToSpendSection />
        <PeaceSection />
        <TrustSection />
        <OrganisationsSection />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
