import type { Metadata } from "next";
import { MilestonesScreen } from "./milestones-screen";

export const metadata: Metadata = { title: "Milestones | PennyPlan", robots: { index: false } };

export default function MilestonesPage() {
  return <MilestonesScreen />;
}
