"use client";

import { Coins, Lightbulb } from "lucide-react";
import { useApp } from "@/app/app/_components/app-provider";
import { useHabits } from "@/lib/queries/habits";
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

export function StreakCard() {
  const { copy } = useApp();
  const habits = useHabits();
  if (!habits.data) return null;
  const days = habits.data.streak.current;
  const week = habits.data.thisWeek;
  const toGo = Math.max(0, week.target - week.daysLogged);
  return (
    <section aria-label="Streak" className="flex items-center gap-4 rounded-pp-lg border border-pp-outline bg-pp-surface p-4">
      <CoinStack count={days} />
      <div className="min-w-0">
        <p className="text-title-md">{copy.streakLine(days)}</p>
        {days > 0 && toGo > 0 && <p className="text-body-sm text-pp-ink-muted">{copy.weekMore(toGo)}</p>}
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
