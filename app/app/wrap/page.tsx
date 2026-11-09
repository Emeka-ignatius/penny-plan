import type { Metadata } from "next";
import { WrapIndexScreen } from "./wrap-index-screen";

export const metadata: Metadata = { title: "Your wraps", robots: { index: false } };

export default function WrapPage() {
  return <WrapIndexScreen />;
}
