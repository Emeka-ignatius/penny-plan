import type { Metadata } from "next";
import { WrapIndexScreen } from "./wrap-index-screen";

export const metadata: Metadata = { title: "Your wraps | PennyPlan", robots: { index: false } };

export default function WrapPage() {
  return <WrapIndexScreen />;
}
