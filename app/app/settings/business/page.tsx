import type { Metadata } from "next";
import { BusinessScreen } from "../_components/business-screen";

export const metadata: Metadata = { title: "My business", robots: { index: false } };

export default function BusinessSettingsPage() {
  return <BusinessScreen />;
}
