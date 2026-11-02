"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/recaps: the month just finished (and whether it has a wrap), plus the wraps already built. */
export const useRecaps = () =>
  useQuery({
    queryKey: keys.recaps,
    queryFn: () => unwrap(api.GET("/v1/recaps")),
    retry: 1,
    staleTime: 60 * 60_000, // a finished month does not change
  });

/** GET /v1/recaps/{period}: one wrap. A month with none comes back as an error the screen shows kindly. */
export const useRecap = (period: string) =>
  useQuery({
    queryKey: keys.recap(period),
    queryFn: () => unwrap(api.GET("/v1/recaps/{period}", { params: { path: { period } } })),
    retry: false,
    staleTime: 60 * 60_000,
  });

/** POST /v1/recaps/{period}/dismiss: "Not now" on the Home card. */
export function useDismissRecap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (period: string) => unwrap(api.POST("/v1/recaps/{period}/dismiss", { params: { path: { period } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.recaps }),
  });
}

/** POST /v1/recaps/{period}/refresh: rebuild a wrap to include entries added after the month closed. */
export function useRefreshRecap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (period: string) => unwrap(api.POST("/v1/recaps/{period}/refresh", { params: { path: { period } } })),
    onSuccess: (recap, period) => {
      queryClient.setQueryData(keys.recap(period), recap);
    },
  });
}

/** POST /v1/recaps/{period}/share: the secret part of a link to this wrap (counts only). The same link every time until sharing is stopped. */
export const useShareWrap = () => useMutation({ mutationFn: (period: string) => unwrap(api.POST("/v1/recaps/{period}/share", { params: { path: { period } } })) });

/** DELETE /v1/recaps/{period}/share: the link stops working for good. */
export const useStopSharingWrap = () => useMutation({ mutationFn: (period: string) => unwrap(api.DELETE("/v1/recaps/{period}/share", { params: { path: { period } } })) });
