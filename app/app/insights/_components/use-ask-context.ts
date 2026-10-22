"use client";

import { useHabits } from "@/lib/queries/habits";
import { useSafeToSpend } from "@/lib/queries/budgets";

/** The two answers that come straight from the API (today's allowance sentence and the streak), if it can be reached. */
export function useBudgetsSafe() {
  const safe = useSafeToSpend();
  const habits = useHabits();
  return { safeMessage: safe.data?.message ?? null, streakDays: habits.data?.streak.current ?? null };
}
