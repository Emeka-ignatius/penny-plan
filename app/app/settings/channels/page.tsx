import type { Metadata } from "next";
import { ChannelsScreen } from "../_components/channels-screen";

export const metadata: Metadata = { title: "Where your money lives", robots: { index: false } };

export default function ChannelsPage() {
  return <ChannelsScreen />;
}
