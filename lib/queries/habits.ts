"use client";

import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/habits: the logging streak, this week's days, and the starter challenge. */
export const useHabits = () =>
  useQuery({
    queryKey: keys.habits,
    queryFn: () => unwrap(api.GET("/v1/habits")),
    retry: 1,
    staleTime: 60_000,
  });
