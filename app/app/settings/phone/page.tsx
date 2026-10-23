import type { Metadata } from "next";
import { PhoneScreen } from "../_components/phone-screen";

export const metadata: Metadata = { title: "On this phone | PennyPlan", robots: { index: false } };

export default function PhonePage() {
  return <PhoneScreen />;
}
