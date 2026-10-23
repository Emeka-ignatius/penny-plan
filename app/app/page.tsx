import type { Metadata } from "next";
import { HomeScreen } from "@/app/app/_components/home/home-screen";

export const metadata: Metadata = { title: "My diary | PennyPlan", robots: { index: false } };

export default function AppHome() {
  return <HomeScreen />;
}
