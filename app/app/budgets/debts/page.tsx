import type { Metadata } from "next";
import { DebtsScreen } from "./_components/debts-screen";

export const metadata: Metadata = { title: "My Debts | PennyPlan", robots: { index: false } };

export default function DebtsPage() {
  return <DebtsScreen />;
}
