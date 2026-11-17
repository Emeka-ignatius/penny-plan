import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cleanSource } from "@/components/survey/flow";
import { hasSessionCookie } from "@/lib/session";
import { GuestSurvey } from "./_components/guest-survey";

export const metadata: Metadata = { title: "Help shape PennyPlan", robots: { index: false } };

/**
 * The survey for anyone, signed in or not. Someone already signed in goes to the copy inside the app, where the answers are tied to
 * their account. Everyone else answers here with no account, and `?ref=tiktok` says where the link came from.
 */
export default async function PublicSurveyPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const jar = await cookies();
  if (hasSessionCookie((name) => jar.get(name))) redirect("/app/survey");
  const { ref } = await searchParams;
  return (
    <div className="pp-app min-h-dvh bg-pp-stage text-pp-on-hero">
      <GuestSurvey founderNumber={process.env.NEXT_PUBLIC_FOUNDER_WHATSAPP} source={cleanSource(typeof ref === "string" ? ref : undefined)} />
    </div>
  );
}
