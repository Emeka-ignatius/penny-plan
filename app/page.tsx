import { CtaSection } from "@/components/pages/landing/cta-section"
import { FeaturesSection } from "@/components/pages/landing/features-section"
import { HeroSection } from "@/components/pages/landing/hero-section"
import { HowItWorksSection } from "@/components/pages/landing/how-it-works"
import { TestimonialsSection } from "@/components/pages/landing/testimonial-section"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Penny Plan - Take Control of Your Finances",
  description: "Track expenses, create budgets, and achieve your financial goals with ExTracker.",
}

export default async function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow">
        <>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <CtaSection />
        </>
      </main>
    </div>
  )
}

