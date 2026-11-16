import Image from "next/image";
import Link from "next/link";
import { LINKS } from "@/components/pages/landing/parts";
import { guideBySlug, type Guide, type GuideBlock } from "@/lib/guides";

function Block({ block }: { block: GuideBlock }) {
  switch (block.kind) {
    case "h2":
      return <h2 className="mt-10 font-display text-[clamp(1.5rem,3vw,2rem)] font-extrabold leading-tight tracking-[-0.02em]">{block.text}</h2>;
    case "p":
      return <p className="mt-4 text-[18px] leading-relaxed text-slate-700">{block.text}</p>;
    case "list":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-6 text-[18px] leading-relaxed text-slate-700">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="mt-6 space-y-6">
          {block.items.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[15px] font-bold text-orange-800">
                {i + 1}
              </span>
              <div>
                <h3 className="text-[19px] font-bold">{step.title}</h3>
                <p className="mt-1 text-[17px] leading-relaxed text-slate-600">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "callout":
      return (
        <aside className="mt-8 rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <p className="text-[17px] font-bold text-orange-900">{block.title}</p>
          <p className="mt-1 text-[17px] leading-relaxed text-slate-700">{block.text}</p>
        </aside>
      );
  }
}

/** One guide: a readable article, a way to start, and links to the next one. Static, no scripts beyond the page itself. */
export function GuidePage({ guide }: { guide: Guide }) {
  const related = guide.related.map(guideBySlug).filter((g): g is Guide => !!g);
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
        <nav aria-label="Breadcrumb" className="text-[14px] text-slate-500">
          <Link href="/guides" className="underline underline-offset-2">
            Guides
          </Link>
        </nav>
        <article>
          <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] font-extrabold leading-tight tracking-[-0.03em]">{guide.title}</h1>
          <p className="mt-4 text-[20px] leading-relaxed text-slate-600">{guide.intro}</p>
          {guide.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </article>

        <div className="mt-14 rounded-2xl bg-orange-700 p-8 text-center text-white">
          <p className="font-display text-2xl font-extrabold">Know where every naira goes.</p>
          <a href={LINKS.signUp} className="mt-5 inline-block rounded-xl bg-white px-7 py-3 font-bold text-orange-800 hover:bg-orange-50">
            Start your diary — free
          </a>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="more-guides" className="mt-12">
            <h2 id="more-guides" className="text-[13px] font-bold uppercase tracking-[0.1em] text-orange-700">
              Keep reading
            </h2>
            <ul className="mt-3 space-y-2">
              {related.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="text-[18px] font-semibold underline underline-offset-2">
                    {g.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/faq" className="text-[18px] font-semibold underline underline-offset-2">
                  Frequently asked questions
                </Link>
              </li>
            </ul>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
        <Link href="/guides" className="px-3 py-3 underline underline-offset-2">
          Guides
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
