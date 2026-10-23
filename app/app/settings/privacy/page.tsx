import type { Metadata } from "next";
import { PrivacyScreen } from "../_components/privacy-screen";

export const metadata: Metadata = { title: "Privacy and your data | PennyPlan", robots: { index: false } };

export default function PrivacyPage() {
  return <PrivacyScreen />;
}
