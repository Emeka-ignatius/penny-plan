import type { Metadata } from "next";
import Link from "next/link";
import { Penny } from "@/app/app/wrap/wrap-art";

export const metadata: Metadata = { title: "PennyPlan", robots: { index: false } };

/** A link that was stopped, mistyped or never made. The same page for all three: it says nothing about who or why. */
export default function SharedWrapGone() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10" style={{ background: "#0E1729", color: "#fff" }}>
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto w-44 rounded-full p-4" style={{ background: "#16233F" }}>
          <Penny mood="wow" className="h-auto w-full" />
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">This link is not valid any more</h1>
        <p className="text-lg" style={{ color: "#B4BFD3" }}>
          The person may have stopped sharing it. You can still start your own wrap.
        </p>
        <Link href="/sign-in" className="flex h-14 w-full items-center justify-center rounded-2xl text-base font-bold" style={{ background: "#FB923C", color: "#0F172A" }}>
          Start your own
        </Link>
      </div>
    </main>
  );
}
