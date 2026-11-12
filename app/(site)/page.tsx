import type { Metadata } from "next";
import { AppPreview } from "@/components/pages/landing/app-preview";
import { GuideSection } from "@/components/pages/landing/guide-section";
import { FinalCta } from "@/components/pages/landing/final-cta";
import { Hero } from "@/components/pages/landing/hero";
import { LandingFooter } from "@/components/pages/landing/landing-footer";
import { OrganisationsSection } from "@/components/pages/landing/organisations-section";
import { PeaceSection } from "@/components/pages/landing/peace-section";
import { ProblemSection } from "@/components/pages/landing/problem-section";
import { SafeToSpendSection } from "@/components/pages/landing/safe-to-spend-section";
import { TrustSection } from "@/components/pages/landing/trust-section";
import { WaysSection } from "@/components/pages/landing/ways-section";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

/** Tells search engines what this is: the organisation and the app. Facts only, nothing that is not on the page. */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    // "Penny Plan" (with a space) is how many people type the name: say so, so search engines connect the two.
    { "@type": "WebSite", name: SITE_NAME, alternateName: ["Penny Plan"], url: siteUrl().origin, inLanguage: "en-NG" },
    { "@type": "Organization", name: SITE_NAME, alternateName: ["Penny Plan"], url: siteUrl().origin, logo: `${siteUrl().origin}/icons/android-chrome-512x512.png` },
    {
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      alternateName: ["Penny Plan"],
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web, Android, iOS (installable web app)",
      description: SITE_DESCRIPTION,
      inLanguage: "en-NG",
      offers: { "@type": "Offer", price: "0", priceCurrency: "NGN" },
    },
  ],
};

export default function LandingPage() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <Hero />
      <AppPreview />
      <main>
        <ProblemSection />
        <WaysSection />
        <SafeToSpendSection />
        <PeaceSection />
        <TrustSection />
        <OrganisationsSection />
        <GuideSection />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
