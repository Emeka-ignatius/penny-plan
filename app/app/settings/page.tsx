import type { Metadata } from "next";
import { SettingsHub } from "./_components/settings-hub";

export const metadata: Metadata = { title: "Settings | PennyPlan", robots: { index: false } };

export default function SettingsPage() {
  return <SettingsHub />;
}
