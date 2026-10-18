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
