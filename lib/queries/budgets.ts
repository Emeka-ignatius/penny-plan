"use client";

import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/budgets/safe-to-spend: today's allowance, what is left, and a kind sentence to show as written. */
export const useSafeToSpend = () =>
  useQuery({
    queryKey: keys.safeToSpend,
    queryFn: () => unwrap(api.GET("/v1/budgets/safe-to-spend")),
    retry: 1,
    staleTime: 60_000,
  });

/** GET /v1/budgets: the person's budgets with spent, remaining and status. */
export const useBudgets = () =>
  useQuery({
    queryKey: keys.budgets,
    queryFn: () => unwrap(api.GET("/v1/budgets")),
    retry: 1,
    staleTime: 60_000,
  });

/** POST /v1/budgets: set a budget for all spending (no category) or for one category, per week or month. */
export const createBudget = (body: { categoryId: string | null; period: "WEEK" | "MONTH"; amountKobo: number }) => unwrap(api.POST("/v1/budgets", { body }));

/** PATCH /v1/budgets/{id}: change a budget's amount. The category and period stay as they were. */
export const updateBudget = (id: string, amountKobo: number) => unwrap(api.PATCH("/v1/budgets/{id}", { params: { path: { id } }, body: { amountKobo } }));

/** DELETE /v1/budgets/{id}: remove a budget. Safe to repeat. */
export const archiveBudget = (id: string) => unwrap(api.DELETE("/v1/budgets/{id}", { params: { path: { id } } }));

/**
 * GET /v1/budgets/history: the last finished weeks or months, each against the limit the person had then. Overall
 * unless a category is given. Periods before a budget existed come back with no limit.
 */
export const useBudgetHistory = (period: "WEEK" | "MONTH", { periods = 4, categoryId, enabled = true }: { periods?: number; categoryId?: string; enabled?: boolean } = {}) =>
  useQuery({
    enabled,
    queryKey: keys.budgetHistory(period, periods, categoryId ?? null),
    queryFn: () => unwrap(api.GET("/v1/budgets/history", { params: { query: { period, periods, ...(categoryId && { categoryId }) } } })),
    retry: 1,
    staleTime: 5 * 60_000,
  });

/** GET /v1/budgets/activity: how many entries sit behind each budget this week or month. */
export const useBudgetActivity = () =>
  useQuery({
    queryKey: keys.budgetActivity,
    queryFn: () => unwrap(api.GET("/v1/budgets/activity")),
    retry: 1,
    staleTime: 60_000,
  });
