"use client";

import { Award, ChevronLeft, Lock } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/app/app/_components/app-provider";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useHabits } from "@/lib/queries/habits";

/** Every milestone in one place: the ones earned (with the day) and the ones still to come. All about showing up, none about spending. */
export function MilestonesScreen() {
  const { copy } = useApp();
  const habits = useHabits();
  const earned = habits.data?.badges ?? [];
  const earnedKeys = new Set(earned.map((b) => b.key));
  const next = Object.keys(copy.badgeInfo).filter((k) => !earnedKeys.has(k));
  const when = (iso: string) => new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

  return (
    <main className="space-y-5 pb-6 lg:mx-auto lg:max-w-2xl">
      <header className="space-y-1">
        <Link href="/app" className="-ml-2 inline-flex min-h-touch items-center gap-1 rounded-pp-md px-2 text-label-md text-pp-ink-muted hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
          <ChevronLeft aria-hidden size={20} strokeWidth={1.75} />
          Home
        </Link>
        <h1 className="text-headline-lg">{copy.milestonesTitle}</h1>
        <p className="text-body-md text-muted-foreground">{copy.milestonesIntro}</p>
      </header>

      {habits.isPending ? (
        <Skeleton aria-busy="true" aria-label="Loading" className="h-64 rounded-pp-lg" />
      ) : (
        <>
          <section aria-labelledby="earned-title" className="space-y-2">
            <h2 id="earned-title" className="text-title-sm">
              {copy.milestonesEarned}
            </h2>
            {earned.length === 0 ? (
              <p className="text-body-md text-pp-ink-muted">{copy.milestonesNone}</p>
            ) : (
              <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
                {earned.map((b) => {
                  const info = copy.badgeInfo[b.key];
                  return info ? (
                    <div key={b.key} className="flex items-center gap-3 px-4 py-3">
                      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pp-brand-container text-pp-on-brand-container">
                        <Award size={22} strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-body-md font-semibold">{info.name}</p>
                        <p className="text-body-sm text-pp-ink-muted">{info.how}</p>
                      </div>
                      <p className="text-body-sm text-pp-ink-subtle">{when(b.earnedAt)}</p>
                    </div>
                  ) : null;
                })}
              </Card>
            )}
          </section>

          {next.length > 0 && (
            <section aria-labelledby="next-title" className="space-y-2">
              <h2 id="next-title" className="text-title-sm">
                {copy.milestonesNext}
              </h2>
              <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
                {next.map((k) => (
                  <div key={k} className="flex items-center gap-3 px-4 py-3 text-pp-ink-muted">
                    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pp-sunken">
                      <Lock size={18} strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-body-md font-semibold">{copy.badgeInfo[k].name}</p>
                      <p className="text-body-sm">{copy.badgeInfo[k].how}</p>
                    </div>
                  </div>
                ))}
              </Card>
            </section>
          )}
        </>
      )}
    </main>
  );
}
