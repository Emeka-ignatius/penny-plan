import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Penny } from "@/app/app/wrap/wrap-art";
import { fetchSharedWrap, sharedWords } from "@/lib/shared-wrap";

const DESCRIPTION = "PennyPlan is a simple money diary: write down what you spend and see where it goes.";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const card = await fetchSharedWrap((await params).token);
  if (!card) return { title: "PennyPlan", robots: { index: false } };
  const { title } = sharedWords(card);
  return { title: `${title} | PennyPlan`, description: DESCRIPTION, robots: { index: false, follow: false }, openGraph: { title, description: DESCRIPTION, type: "website" }, twitter: { card: "summary_large_image", title, description: DESCRIPTION } };
}

/**
 * What someone sees when they open a wrap a friend shared. Counts only, from nobody in particular: no name, no amounts, no
 * categories. The point of the page is the way in: "Start your own".
 */
export default async function SharedWrapPage({ params }: { params: Promise<{ token: string }> }) {
  const card = await fetchSharedWrap((await params).token);
  if (!card) notFound();
  const { title, streak, milestones } = sharedWords(card);
  const chips = [streak, milestones].filter((c): c is string => c !== null);

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10" style={{ background: "#0E1729", color: "#fff" }}>
      <div className="w-full max-w-md space-y-6 text-center">
        <p className="font-display text-base font-extrabold tracking-tight">
          PennyPlan <span style={{ color: "#FB923C" }}>Wrap</span>
        </p>
        <div className="mx-auto w-56 rounded-full p-4" style={{ background: "#16233F" }}>
          <Penny mood="smile" right="up" className="h-auto w-full" />
        </div>
        <div className="space-y-3">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">{title}</h1>
          {chips.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-2">
              {chips.map((c) => (
                <li key={c} className="rounded-full px-3 py-1 text-sm font-semibold" style={{ background: "rgba(255,255,255,0.12)" }}>
                  {c}
                </li>
              ))}
            </ul>
          )}
          <p className="text-lg leading-snug" style={{ color: "#B4BFD3" }}>
            {DESCRIPTION}
          </p>
        </div>
        <div className="space-y-3">
          <Link href="/sign-in" className="flex h-14 w-full items-center justify-center rounded-2xl text-base font-bold" style={{ background: "#FB923C", color: "#0F172A" }}>
            Start your own
          </Link>
          <Link href="/" className="inline-flex min-h-touch items-center text-sm underline underline-offset-4" style={{ color: "#B4BFD3" }}>
            What is PennyPlan?
          </Link>
        </div>
        <p className="text-xs" style={{ color: "#8A97AE" }}>
          This page shows counts only. No names, no amounts.
        </p>
      </div>
    </main>
  );
}
