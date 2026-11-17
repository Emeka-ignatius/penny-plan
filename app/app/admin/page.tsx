import type { Metadata } from "next";
import { AdminScreen } from "./_components/admin-screen";

export const metadata: Metadata = { title: "How PennyPlan is doing", robots: { index: false } };

export default function AdminPage() {
  return <AdminScreen />;
}
