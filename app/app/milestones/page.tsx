import type { Metadata } from "next";
import { MilestonesScreen } from "./milestones-screen";

export const metadata: Metadata = { title: "Milestones", robots: { index: false } };

export default function MilestonesPage() {
  return <MilestonesScreen />;
}
