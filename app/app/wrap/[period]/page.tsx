import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WrapStory } from "../wrap-story";

export const metadata: Metadata = { title: "Your wrap | PennyPlan", robots: { index: false } };

export default async function WrapPeriodPage({ params }: { params: Promise<{ period: string }> }) {
  const { period } = await params;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) notFound();
  return <WrapStory period={period} />;
}
