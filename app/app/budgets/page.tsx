import type { Metadata } from "next";
import { BudgetsScreen } from "./_components/budgets-screen";

export const metadata: Metadata = { title: "Budgets | PennyPlan", robots: { index: false } };

export default function BudgetsPage() {
  return <BudgetsScreen />;
}
