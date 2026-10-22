import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasSessionCookie, safeNext } from "@/lib/session";
import { ConfirmScreen } from "./confirm-screen";

// The address carries a one-time link. Never indexed, and never sent on to another site as a referrer.
export const metadata: Metadata = { title: "Finish signing in | PennyPlan", robots: { index: false }, referrer: "no-referrer" };

/** What the sign-in library issues: letters, digits, dashes and underscores only. Anything else is not one of our links. */
const LOOKS_RIGHT = /^[A-Za-z0-9_-]{16,128}$/;

/**
 * The page the emailed link opens. Showing it uses nothing up: only the person's tap on "Continue" does. That is what
 * keeps mail filters that open every link from using the one-time link before the person ever sees it.
 */
export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string; next?: string }> }) {
  const { token, next } = await searchParams;
  const target = safeNext(next);

  // Already signed in on this phone (the link was opened here before): just carry on.
  const jar = await cookies();
  if (hasSessionCookie((name) => jar.get(name))) redirect(target);

  return <ConfirmScreen token={token && LOOKS_RIGHT.test(token) ? token : null} next={target} />;
}
