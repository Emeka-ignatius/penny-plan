import type { Metadata } from "next";
import { OnboardingFlow } from "./_components/onboarding-flow";

export const metadata: Metadata = { title: "Set up | PennyPlan", robots: { index: false } };

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
