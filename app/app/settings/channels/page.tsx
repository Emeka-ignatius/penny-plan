import type { Metadata } from "next";
import { ChannelsScreen } from "../_components/channels-screen";

export const metadata: Metadata = { title: "Where your money lives | PennyPlan", robots: { index: false } };

export default function ChannelsPage() {
  return <ChannelsScreen />;
}
