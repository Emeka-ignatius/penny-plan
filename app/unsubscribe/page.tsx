import type { Metadata } from "next";
import { UnsubscribeScreen } from "./unsubscribe-screen";

export const metadata: Metadata = { title: "Stop these emails | PennyPlan", robots: { index: false } };

/**
 * The page behind "Stop these emails" at the bottom of every email. It asks first (one button) instead of stopping on open,
 * because mail scanners open every link in a message. No sign-in needed: the link itself says who it is for.
 */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  return <UnsubscribeScreen token={t ?? ""} />;
}
