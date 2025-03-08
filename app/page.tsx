import { CtaSection } from "@/components/pages/landing/cta-section"
import { FeaturesSection } from "@/components/pages/landing/features-section"
import { HeroParallaxDemo } from "@/components/pages/landing/hero-parallex"
import { HowItWorksSection } from "@/components/pages/landing/how-it-works"
import { OnboardingVideo } from "@/components/pages/landing/onboarding-video"
import { TestimonialsSection } from "@/components/pages/landing/testimonial-section"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Penny Plan - Take Control of Your Finances",
  description: "Track expenses, create budgets, and achieve your financial goals with PennyPlan.",
}

export default async function LandingPage() {
  
  return (
    <div className="flex overflow-hidden  flex-col min-h-screen">
      <main className="flex-grow">
        <>
        <HeroParallaxDemo/>
        <FeaturesSection />
        <HowItWorksSection />
        <OnboardingVideo/>
        <TestimonialsSection />
        <CtaSection />
        </>
      </main>
    </div>
  )
}

