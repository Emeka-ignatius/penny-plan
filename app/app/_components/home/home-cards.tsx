"use client";

import { Award, Coins, Lightbulb, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/app/app/_components/app-provider";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/messages/fill";
import { useHabits, useNoSpendToday } from "@/lib/queries/habits";
import { useDismissRecap, useRecaps } from "@/lib/queries/recaps";
import { monthOf } from "@/app/app/wrap/wrap-format";
import { useWeeklyDigest } from "@/lib/queries/insights";

// ------------------------------------------------------------------------------ Streak and tip

function CoinStack({ count }: { count: number }) {
  const coins = Math.min(count, 10);
  return (
    <span aria-hidden className="flex h-14 w-12 shrink-0 flex-col-reverse items-center justify-start">
      {coins === 0 ? <Coins size={28} strokeWidth={1.75} className="mb-2 text-pp-ink-subtle" /> : Array.from({ length: coins }, (_, i) => <span key={i} className="-mt-1.5 h-3 w-10 rounded-full border border-pp-brand bg-pp-brand-container first:mt-0" />)}
    </span>
  );
}

const SEEN_BADGES = "pp-seen-badges";
const NEW_BADGE_DAYS = 2;
const DAY_INITIALS = ["M", "T", "W", "T", "F", "S", "S"];

const readSeen = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SEEN_BADGES) ?? "[]") as string[];
  } catch {
    return [];
  }
};

/** A milestone earned in the last couple of days that this phone has not celebrated yet: shown once, then remembered. */
function NewMilestone({ badges }: { badges: { key: string; earnedAt: string }[] }) {
  const { copy } = useApp();
  const [seen, setSeen] = useState<string[] | null>(null);
  useEffect(() => setSeen(readSeen()), []);
  if (seen === null) return null;
  const fresh = badges.filter((b) => !seen.includes(b.key) && Date.now() - Date.parse(b.earnedAt) < NEW_BADGE_DAYS * 86_400_000).at(-1);
  const info = fresh && copy.badgeInfo[fresh.key];
  if (!fresh || !info) return null;
  const dismiss = () => {
    const next = [...new Set([...seen, ...badges.map((b) => b.key)])];
    try {
      localStorage.setItem(SEEN_BADGES, JSON.stringify(next));
    } catch {
      /* private window: it will show again, which is harmless */
    }
    setSeen(next);
  };
  return (
    <div role="status" className="flex items-center gap-3 rounded-pp-md bg-pp-brand-container p-3 text-pp-on-brand-container">
      <Award aria-hidden size={24} strokeWidth={1.75} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-label-md">{copy.milestoneNew}</p>
        <p className="text-body-md font-semibold">{info.name}</p>
        <p className="text-body-sm">{info.how}</p>
      </div>
      <Button type="button" size="sm" variant="secondary" onClick={dismiss}>
        {copy.milestoneDismiss}
      </Button>
    </div>
  );
}

/** The week at a glance: seven dots (filled = logged or "nothing spent", half = a rest day that kept the streak, ringed = today). */
function WeekRing({ days, today }: { days: { date: string; logged: boolean; rest: boolean }[]; today: string }) {
  return (
    <ol aria-hidden className="flex gap-2">
      {days.map((d, i) => (
        <li key={d.date} className="flex flex-col items-center gap-1">
          <span className={`size-5 rounded-full border-2 ${d.logged ? "border-pp-brand bg-pp-brand" : d.rest ? "border-pp-brand bg-pp-brand-container" : d.date === today ? "border-pp-brand bg-transparent" : "border-pp-outline bg-transparent"}`} />
          <span className="text-label-sm text-pp-ink-subtle">{DAY_INITIALS[i]}</span>
        </li>
      ))}
    </ol>
  );
}

/** On Home in a new month: "Your October wrap is ready". Only when that month had enough logged days, and not after "Not now". */
export function WrapCard() {
  const { copy } = useApp();
  const recaps = useRecaps();
  const dismiss = useDismissRecap();
  const latest = recaps.data?.latest;
  if (!latest?.ready || latest.dismissed) return null;
  return (
    <section aria-label={fill(copy.wrapCardTitle, { month: monthOf(latest.period) })} className="space-y-3 rounded-pp-lg bg-pp-brand-container p-4 text-pp-on-brand-container">
      <div className="flex items-start gap-3">
        <Sparkles aria-hidden size={24} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        <div>
          <p className="text-title-md">{fill(copy.wrapCardTitle, { month: monthOf(latest.period) })}</p>
          <p className="text-body-md">{copy.wrapCardBody}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm">
          <Link href={`/app/wrap/${latest.period}`}>{copy.wrapOpen}</Link>
        </Button>
        <Button type="button" size="sm" variant="secondary" disabled={dismiss.isPending} onClick={() => dismiss.mutate(latest.period)}>
          {copy.wrapNotNow}
        </Button>
      </div>
    </section>
  );
}

export function StreakCard() {
  const { copy } = useApp();
  const habits = useHabits();
  const noSpend = useNoSpendToday();
  if (!habits.data) return null;
  const days = habits.data.streak.current;
  const week = habits.data.thisWeek;
  const toGo = Math.max(0, week.target - week.daysLogged);
  const today = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const restThisWeek = week.days.some((d) => d.rest);
  return (
    <section aria-label="Streak" className="space-y-3 rounded-pp-lg border border-pp-outline bg-pp-surface p-4">
      <NewMilestone badges={habits.data.badges} />
      <div className="flex items-center gap-4">
        <CoinStack count={days} />
        <div className="min-w-0">
          <p className="text-title-md">{copy.streakLine(days)}</p>
          {toGo === 0 ? <p className="text-body-sm text-pp-ink-muted">{copy.steadyWeek}</p> : days > 0 && <p className="text-body-sm text-pp-ink-muted">{copy.weekMore(toGo)}</p>}
          {restThisWeek && days > 0 && <p className="text-body-sm text-pp-ink-muted">{copy.restDayNote}</p>}
        </div>
      </div>
      <WeekRing days={week.days} today={today} />
      <div className="flex flex-wrap items-center gap-3">
        {habits.data.checkedInToday ? (
          noSpend.isSuccess && <p role="status" className="text-body-sm text-pp-ink-muted">{copy.noSpendDone}</p>
        ) : (
          <Button type="button" size="sm" variant="secondary" loading={noSpend.isPending} onClick={() => noSpend.mutate()}>
            {copy.noSpendToday}
          </Button>
        )}
        <Link href="/app/milestones" className="inline-flex min-h-touch items-center text-body-sm text-pp-brand underline underline-offset-2">
          {copy.milestonesSee}
        </Link>
      </div>
    </section>
  );
}

export function TipCard() {
  const { copy } = useApp();
  const weekly = useWeeklyDigest();
  if (!weekly.data?.tip.text) return null;
  return (
    <section aria-labelledby="tip-title" className="flex gap-3 rounded-pp-lg bg-pp-brand-container p-4 text-pp-on-brand-container">
      <Lightbulb aria-hidden size={24} strokeWidth={1.75} className="mt-0.5 shrink-0" />
      <div>
        <h2 id="tip-title" className="text-label-md">
          {copy.tipTitle}
        </h2>
        <p className="text-body-md">{weekly.data.tip.text}</p>
      </div>
    </section>
  );
}
