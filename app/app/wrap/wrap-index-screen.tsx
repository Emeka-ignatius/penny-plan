"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/app/app/_components/app-provider";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecaps } from "@/lib/queries/recaps";
import { monthOf } from "./wrap-format";

/** Every wrap you have, newest first. The month just finished comes first when it has one. */
export function WrapIndexScreen() {
  const { copy } = useApp();
  const recaps = useRecaps();
  const periods = recaps.data ? [...(recaps.data.latest.ready ? [recaps.data.latest.period] : []), ...recaps.data.past] : [];

  return (
    <main className="space-y-5 pb-6 lg:mx-auto lg:max-w-2xl">
      <header className="space-y-1">
        <Link href="/app" className="-ml-2 inline-flex min-h-touch items-center gap-1 rounded-pp-md px-2 text-label-md text-pp-ink-muted hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
          <ChevronLeft aria-hidden size={20} strokeWidth={1.75} />
          {copy.wrapHome}
        </Link>
        <h1 className="text-headline-lg">{copy.wrapAllTitle}</h1>
      </header>
      {recaps.isPending ? (
        <Skeleton aria-busy="true" aria-label="Loading" className="h-40 rounded-pp-lg" />
      ) : periods.length === 0 ? (
        <p className="text-body-md text-pp-ink-muted">{copy.wrapAllNone}</p>
      ) : (
        <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
          {periods.map((p) => (
            <Link key={p} href={`/app/wrap/${p}`} className="flex min-h-touch items-center justify-between gap-3 px-4 py-3 hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand">
              <span className="text-body-md font-semibold">{monthOf(p, true)}</span>
              <ChevronRight aria-hidden size={20} strokeWidth={1.75} className="text-pp-ink-subtle" />
            </Link>
          ))}
        </Card>
      )}
    </main>
  );
}
