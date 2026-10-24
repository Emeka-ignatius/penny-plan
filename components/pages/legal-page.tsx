import Image from "next/image";
import Link from "next/link";
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderLegal } from "@/lib/legal/markdown";

/** Reads one policy file at build time (the pages are static), so the wording lives in one place: docs/v2. */
export function LegalPage({ file }: { file: "PennyPlan Privacy Policy.md" | "PennyPlan Terms of Service.md" }) {
  const { title, blocks } = renderLegal(readFileSync(path.join(process.cwd(), "docs", "v2", file), "utf8"));
  return (
    <div className="pp-app min-h-dvh bg-pp-canvas text-pp-ink">
      <header className="border-b border-pp-outline bg-pp-surface">
        <div className="mx-auto flex h-16 max-w-[760px] items-center justify-between px-4">
          <Link href="/" aria-label="PennyPlan">
            <Image src="/assets/penny-plan-trans.png" alt="" width={100} height={100} className="h-7 w-auto" />
          </Link>
          <Link href="/sign-in" className="inline-flex min-h-touch items-center text-label-lg text-pp-brand">Sign in</Link>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] space-y-4 px-4 py-10">
        <h1 className="font-display text-display-lg">{title}</h1>
        {blocks}
      </main>
      <footer className="border-t border-pp-outline px-4 py-8 text-center text-body-sm text-pp-ink-muted">
        <Link href="/privacy" className="px-3 py-3 underline underline-offset-2">Privacy Policy</Link>
        <Link href="/terms" className="px-3 py-3 underline underline-offset-2">Terms of Service</Link>
      </footer>
    </div>
  );
}
