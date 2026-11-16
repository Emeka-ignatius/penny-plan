import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LINKS } from "@/components/pages/landing/parts";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Money guides",
  description: "Plain, practical guides on budgeting in naira, tracking ajo and esusu, and managing money when your income is irregular.",
  alternates: { canonical: "/guides" },
};
export const dynamic = "force-static";

export default function GuidesIndex() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[760px] items-center justify-between px-4">
          <Link href="/" aria-label="PennyPlan home">
            <Image src="/assets/penny-plan-dark.png" alt="PennyPlan" width={120} height={35} className="h-7 w-auto" />
          </Link>
          <Link href={LINKS.signIn} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-orange-700">
            Sign in
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-4 py-12">
        <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-extrabold leading-tight tracking-[-0.03em]">Money guides</h1>
        <p className="mt-3 text-[18px] leading-relaxed text-slate-600">Short, practical guides for how money really works here.</p>
        <ul className="mt-8 space-y-4">
          {GUIDES.map((g) => (
            <li key={g.slug} className="rounded-2xl border border-slate-200 bg-white p-5">
              <Link href={`/guides/${g.slug}`} className="text-[20px] font-bold underline-offset-2 hover:underline">
                {g.title}
              </Link>
              <p className="mt-2 text-[16px] leading-relaxed text-slate-600">{g.description}</p>
            </li>
          ))}
        </ul>
      </main>
      <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
        <Link href="/faq" className="px-3 py-3 underline underline-offset-2">
          FAQ
        </Link>
        <Link href="/privacy" className="px-3 py-3 underline underline-offset-2">
          Privacy Policy
        </Link>
        <Link href="/terms" className="px-3 py-3 underline underline-offset-2">
          Terms of Service
        </Link>
      </footer>
    </div>
  );
}
