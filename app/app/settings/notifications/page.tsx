import type { Metadata } from "next";
import { NotificationsScreen } from "../_components/notifications-screen";

export const metadata: Metadata = { title: "Reminders and alerts | PennyPlan", robots: { index: false } };

export default function NotificationsPage() {
  return <NotificationsScreen />;
}
