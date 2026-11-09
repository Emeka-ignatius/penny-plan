import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LINKS } from "@/components/pages/landing/parts";
import { ALL_FAQ, FAQ_GROUPS } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Is PennyPlan free? Does it need my bank login? Can I track spending on WhatsApp? Answers about the money diary app for Nigerians.",
  alternates: { canonical: "/faq" },
};
export const dynamic = "force-static";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ALL_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function FaqPage() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[820px] items-center justify-between px-4">
          <Link href="/" aria-label="PennyPlan home">
            <Image src="/assets/penny-plan-dark.png" alt="PennyPlan" width={120} height={35} className="h-7 w-auto" />
          </Link>
          <Link href={LINKS.signIn} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-orange-700">
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[820px] px-4 py-12">
        <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-extrabold leading-tight tracking-[-0.03em]">Frequently asked questions</h1>
        <p className="mt-3 text-[18px] leading-relaxed text-slate-600">Short answers about PennyPlan, the money diary app for Nigerians.</p>

        {FAQ_GROUPS.map((g) => (
          <section key={g.title} aria-labelledby={`faq-${g.title}`} className="mt-10">
            <h2 id={`faq-${g.title}`} className="text-[13px] font-bold uppercase tracking-[0.1em] text-orange-700">
              {g.title}
            </h2>
            <div className="mt-3 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {g.items.map((f) => (
                <details key={f.q} className="group px-5 py-4">
                  <summary className="cursor-pointer list-none text-[17px] font-semibold marker:content-none">{f.q}</summary>
                  <p className="mt-2 text-[16px] leading-relaxed text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}

        <div className="mt-12 rounded-2xl bg-orange-700 p-8 text-center text-white">
          <p className="font-display text-2xl font-extrabold">Know where every naira goes.</p>
          <a href={LINKS.signUp} className="mt-5 inline-block rounded-xl bg-white px-7 py-3 font-bold text-orange-800 hover:bg-orange-50">
            Start your diary — free
          </a>
        </div>
        <p className="mt-8 text-center text-[15px] text-slate-600">
          Still stuck? Write to{" "}
          <a href={LINKS.contact} className="font-semibold text-orange-700 underline underline-offset-2">
            support@pennyplan.com.ng
          </a>
        </p>
      </main>

      <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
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
