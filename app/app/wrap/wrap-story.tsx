"use client";

import { Award, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode, type TouchEvent } from "react";
import { toast } from "sonner";
import { useApp } from "@/app/app/_components/app-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNaira } from "@/lib/money";
import { fill } from "@/lib/messages/fill";
import { useRecap, useRefreshRecap } from "@/lib/queries/recaps";
import { dayName, monthOf, shortDay } from "./wrap-format";

const SWIPE_PX = 50;

/**
 * A finished month, one idea at a time. Swipe, or use Back and Next. Every figure is the person's own; nothing is praised or
 * scolded, and nobody else's numbers are ever shown.
 */
export function WrapStory({ period }: { period: string }) {
  const { copy } = useApp();
  const recap = useRecap(period);
  const refresh = useRefreshRecap();
  const [step, setStep] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const month = monthOf(period);

  if (recap.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="mx-auto h-[28rem] max-w-md rounded-pp-lg" />;
  if (recap.isError || !recap.data) {
    return (
      <main className="mx-auto max-w-md space-y-4">
        <p className="text-body-md text-pp-ink-muted">{copy.wrapNone}</p>
        <Button asChild size="app" block>
          <Link href="/app">{copy.wrapHome}</Link>
        </Button>
      </main>
    );
  }

  const r = recap.data;
  const change = r.previousSpentKobo > 0 ? r.spentKobo - r.previousSpentKobo : null;
  const changeLine = change === null ? null : Math.abs(change) / r.previousSpentKobo < 0.05 ? copy.wrapSame : fill(change < 0 ? copy.wrapLess : copy.wrapMore, { amount: formatNaira(Math.abs(change)) });
  const earned = r.badges.filter((k) => copy.badgeInfo[k]);

  const cards: { key: string; body: ReactNode }[] = [
    {
      key: "open",
      body: (
        <>
          <p className="text-label-md uppercase tracking-wide text-pp-ink-muted">{month}</p>
          <h1 className="text-headline-lg">{fill(copy.wrapOpenTitle, { n: r.daysLogged, days: r.daysInMonth })}</h1>
          <p className="text-body-md text-pp-ink-muted">{fill(copy.wrapOpenBody, { month })}</p>
        </>
      ),
    },
    {
      key: "spent",
      body: (
        <>
          <h2 className="text-headline-lg">{r.spentKobo > 0 ? fill(copy.wrapSpentTitle, { amount: formatNaira(r.spentKobo) }) : copy.wrapSpentNone}</h2>
          {changeLine && r.spentKobo > 0 && <p className="text-body-lg text-pp-ink-muted">{changeLine}</p>}
        </>
      ),
    },
    ...(r.topCategories.length
      ? [
          {
            key: "where",
            body: (
              <>
                <h2 className="text-title-lg">{copy.wrapWhere}</h2>
                <ul className="space-y-3">
                  {r.topCategories.map((c) => (
                    <li key={c.name} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-body-lg">{c.name}</span>
                        <span className="pp-num text-body-lg font-semibold">{formatNaira(c.spentKobo)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-pp-sunken">
                        <div className="h-2 rounded-full bg-pp-brand" style={{ width: `${Math.max(4, Math.round((100 * c.spentKobo) / Math.max(r.spentKobo, 1)))}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            ),
          },
        ]
      : []),
    ...(r.biggestDay || r.quietStretch
      ? [
          {
            key: "days",
            body: (
              <>
                {r.biggestDay && <p className="text-title-lg">{fill(copy.wrapBiggest, { date: dayName(r.biggestDay.date), amount: formatNaira(r.biggestDay.spentKobo) })}</p>}
                {r.quietStretch && <p className="text-body-lg text-pp-ink-muted">{fill(copy.wrapQuiet, { n: r.quietStretch.days, from: shortDay(r.quietStretch.from), to: shortDay(r.quietStretch.to) })}</p>}
              </>
            ),
          },
        ]
      : []),
    {
      key: "streak",
      body: (
        <>
          {r.bestStreak >= 2 && <h2 className="text-title-lg">{fill(copy.wrapStreak, { n: r.bestStreak })}</h2>}
          <h3 className="text-label-md uppercase tracking-wide text-pp-ink-muted">{copy.wrapBadges}</h3>
          {earned.length === 0 ? (
            <p className="text-body-md text-pp-ink-muted">{copy.wrapNoBadges}</p>
          ) : (
            <ul className="space-y-3">
              {earned.map((k) => (
                <li key={k} className="flex items-center gap-3">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pp-brand-container text-pp-on-brand-container">
                    <Award size={22} strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block text-body-md font-semibold">{copy.badgeInfo[k].name}</span>
                    <span className="block text-body-sm text-pp-ink-muted">{copy.badgeInfo[k].how}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      ),
    },
    {
      key: "tip",
      body: (
        <>
          <h2 className="text-label-md uppercase tracking-wide text-pp-ink-muted">{copy.wrapTipTitle}</h2>
          <p className="text-title-lg">{r.tipText}</p>
        </>
      ),
    },
    {
      key: "close",
      body: (
        <>
          <h2 className="text-headline-lg">{copy.wrapCloseTitle}</h2>
          <p className="text-body-md text-pp-ink-muted">{copy.wrapCloseBody}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button asChild size="app">
              <Link href="/app">{copy.wrapHome}</Link>
            </Button>
            <Button
              type="button"
              size="app"
              variant="secondary"
              loading={refresh.isPending}
              onClick={() => refresh.mutate(period, { onSuccess: () => toast(copy.wrapUpdated, { duration: 2500 }) })}
            >
              {copy.wrapUpdate}
            </Button>
          </div>
        </>
      ),
    },
  ];

  const last = cards.length - 1;
  const at = Math.min(step, last);
  const go = (to: number) => setStep(Math.max(0, Math.min(last, to)));
  const onTouchEnd = (e: TouchEvent) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    setStartX(null);
    if (Math.abs(dx) >= SWIPE_PX) go(at + (dx < 0 ? 1 : -1));
  };

  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-md flex-col gap-4 pb-6" onKeyDown={(e) => (e.key === "ArrowRight" ? go(at + 1) : e.key === "ArrowLeft" ? go(at - 1) : undefined)}>
      <Link href="/app" className="-ml-2 inline-flex min-h-touch items-center gap-1 self-start rounded-pp-md px-2 text-label-md text-pp-ink-muted hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
        <ChevronLeft aria-hidden size={20} strokeWidth={1.75} />
        {copy.wrapHome}
      </Link>
      <ol aria-hidden className="flex gap-1.5">
        {cards.map((c, i) => (
          <li key={c.key} className={`h-1.5 flex-1 rounded-full ${i <= at ? "bg-pp-brand" : "bg-pp-sunken"}`} />
        ))}
      </ol>
      <section
        aria-live="polite"
        aria-label={fill(copy.wrapStep, { i: at + 1, n: cards.length })}
        onTouchStart={(e) => setStartX(e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
        className="flex flex-1 flex-col justify-center gap-4 rounded-pp-lg border border-pp-outline bg-pp-surface p-6"
      >
        {cards[at].body}
      </section>
      <div className="flex gap-3">
        <Button type="button" size="app" variant="secondary" disabled={at === 0} onClick={() => go(at - 1)} className="flex-1">
          {copy.wrapBack}
        </Button>
        <Button type="button" size="app" disabled={at === last} onClick={() => go(at + 1)} className="flex-1">
          {copy.wrapNext}
        </Button>
      </div>
    </main>
  );
}
