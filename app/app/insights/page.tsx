import type { Metadata } from "next";
import { InsightsScreen } from "./_components/insights-screen";

export const metadata: Metadata = { title: "Insights | PennyPlan", robots: { index: false } };

export default function InsightsPage() {
  return <InsightsScreen />;
}
