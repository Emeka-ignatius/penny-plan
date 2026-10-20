"use client";

import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

export type SummaryPeriod = "today" | "week" | "month" | "last_week" | "last_month";

/**
 * GET /v1/insights/summary?period=...: totals, the period before, top categories and a bar per day. Weeks run
 * Monday to Sunday and days follow the person's own time zone.
 */
export const useSummary = (period: SummaryPeriod, { enabled = true }: { enabled?: boolean } = {}) =>
  useQuery({
    enabled,
    queryKey: keys.summary(period),
    queryFn: () => unwrap(api.GET("/v1/insights/summary", { params: { query: { period } } })),
    retry: 1,
    staleTime: 60_000,
  });

export const useWeekSummary = () => useSummary("week");

/** GET /v1/insights/weekly: the weekly digest (summary, pattern, tip, recap) in the person's language. */
export const useWeeklyDigest = () =>
  useQuery({
    queryKey: keys.weeklyDigest,
    queryFn: () => unwrap(api.GET("/v1/insights/weekly")),
    retry: 1,
    staleTime: 10 * 60_000,
  });

/**
 * GET /v1/insights/weekday-pattern: the usual amount on each weekday over the last finished weeks, for spending
 * (optionally one category) or money received. `enough: false` means too little history, so show nothing.
 */
export const useWeekdayPattern = (type: "EXPENSE" | "INCOME", { weeks = 6, categoryId, enabled = true }: { weeks?: number; categoryId?: string; enabled?: boolean } = {}) =>
  useQuery({
    enabled,
    queryKey: keys.weekdayPattern(type, weeks, categoryId ?? null),
    queryFn: () => unwrap(api.GET("/v1/insights/weekday-pattern", { params: { query: { type, weeks, ...(categoryId && { categoryId }) } } })),
    retry: 1,
    staleTime: 10 * 60_000,
  });
