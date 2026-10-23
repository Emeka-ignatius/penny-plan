import type { Metadata } from "next";
import { ActivityScreen } from "@/app/app/activity/_components/activity-screen";

export const metadata: Metadata = { title: "Activity | PennyPlan", robots: { index: false } };

export default function ActivityPage() {
  return <ActivityScreen />;
}
