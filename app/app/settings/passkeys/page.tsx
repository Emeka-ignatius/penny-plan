import type { Metadata } from "next";
import { PasskeysScreen } from "../_components/passkeys-screen";

export const metadata: Metadata = { title: "Fingerprint or face sign-in | PennyPlan", robots: { index: false } };

export default function PasskeysPage() {
  return <PasskeysScreen />;
}
