"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/habits: the logging streak, this week's days, the starter challenge and the milestones earned. */
export const useHabits = () =>
  useQuery({
    queryKey: keys.habits,
    queryFn: () => unwrap(api.GET("/v1/habits")),
    retry: 1,
    staleTime: 60_000,
  });

/** POST /v1/habits/no-spend: "nothing spent today" counts as a logged day. The answer is the refreshed picture, shown at once. */
export function useNoSpendToday() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST("/v1/habits/no-spend")),
    onSuccess: (habits) => queryClient.setQueryData(keys.habits, habits),
  });
}
