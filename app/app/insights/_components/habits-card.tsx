"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useCategories } from "@/lib/queries/categories";
import { useApp } from "../../_components/app-provider";
import { useLocalEntries } from "../../_lib/use-local-entries";
import { boundsOf } from "../_lib/ask";
import { buildHabits, type HabitInput } from "../_lib/habits";
import type { InsightsPeriod } from "../_lib/insights";

interface Props {
  period: InsightsPeriod;
  chargesTotalKobo: number;
  chargesCount: number;
  logging: HabitInput["logging"];
  pace: HabitInput["pace"];
}

/**
 * "Habits worth a look": real observations from the person's own numbers (charges paid, a spend repeated, being a
 * little ahead of pace, days logged), each with a way to see the entries. No predictions and no promised savings.
 */
export function HabitsCard({ period, chargesTotalKobo, chargesCount, logging, pace }: Props) {
  const { copy } = useApp();
  const { nameOf } = useCategories();
  // Personal: these are spending observations. (Logged days and streaks come from the server and count business entries too.)
  const entries = useLocalEntries("personal");
  const { start, end } = boundsOf(period);
  const inPeriod = entries.filter((e) => !e.deleted && Date.parse(e.occurredAt) >= start.getTime() && Date.parse(e.occurredAt) < end.getTime());
  const items = buildHabits({ copy, period, entriesInPeriod: inPeriod, nameOf, chargesTotalKobo, chargesCount, logging, pace });

  return (
    <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-title-md">{copy.habitsTitle}</h2>
        {items.length > 0 && <span className="text-label-sm text-muted-foreground">{copy.habitsCount(items.length)}</span>}
      </div>
      {items.length === 0 ? (
        <p className="text-body-md text-muted-foreground">{copy.habitsNone}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-pp-md bg-pp-brand-container p-3 text-pp-on-brand-container">
              <p className="text-body-md">{item.text}</p>
              {item.href && (
                <Link href={item.href} className="mt-1 inline-flex min-h-touch items-center text-label-md underline underline-offset-4">
                  {copy.habitsLook}
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
