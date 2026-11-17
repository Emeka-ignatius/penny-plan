import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasSessionCookie, safeNext } from "@/lib/session";
import { SignInScreen } from "./_components/sign-in-screen";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

/** What the sign-in library tells us went wrong with a link or with Google, in plain terms for the page. */
const noticeFor = (error?: string): "link" | "google" | null => {
  if (!error) return null;
  if (error === "google" || /^(access_denied|unable_to|oauth|state|account_not_linked|email_not_found)/i.test(error)) return "google";
  return "link"; // INVALID_TOKEN, EXPIRED_TOKEN, or our own marker: the email link no longer works
};

/** Where `next` is any in-app page the person was heading to; anything else falls back to the diary. */
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; email?: string }> }) {
  const { next, error, email } = await searchParams;
  const target = safeNext(next);

  // A link works once. If it was opened a second time (a second tap, a mail app that opens links twice) the first
  // opening already signed this phone in, so carry on into the diary rather than show a sign-in page.
  const jar = await cookies();
  if (error && hasSessionCookie((name) => jar.get(name))) redirect(target);

  // `email` only fills the box (the survey sends people here with the one they left); it is never trusted for anything else.
  const initialEmail = typeof email === "string" && email.length <= 254 ? email : "";
  return <SignInScreen next={target} notice={noticeFor(error)} initialEmail={initialEmail} />;
}
