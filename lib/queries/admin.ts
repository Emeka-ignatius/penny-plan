"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { components } from "@/lib/api/schema";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/admin/overview: people, sign-ups by source (and how many of each logged something), sign-ups per day. Owner only. */
export const useAdminOverview = (days: number, enabled = true) =>
  useQuery({
    queryKey: keys.adminOverview(days),
    queryFn: () => unwrap(api.GET("/v1/admin/overview", { params: { query: { days } } })),
    enabled,
    retry: 1,
    staleTime: 60_000,
  });

/** GET /v1/admin/survey: how many chose each answer, the "very disappointed" share, answers by source. Owner only. */
export const useAdminSurvey = (enabled = true) =>
  useQuery({
    queryKey: keys.adminSurvey,
    queryFn: () => unwrap(api.GET("/v1/admin/survey")),
    enabled,
    retry: 1,
    staleTime: 60_000,
  });

export type AdminNotice = components["schemas"]["NoticeStatusResponse"];

/** GET /v1/admin/notice: the Terms and Privacy Policy notice, its words and how far it has gone. Owner only. */
export const useAdminNotice = (enabled = true) =>
  useQuery({
    queryKey: keys.adminNotice,
    queryFn: () => unwrap(api.GET("/v1/admin/notice")),
    enabled,
    retry: 1,
    // while it is going out, the count is read again each minute
    refetchInterval: (query) => (query.state.data?.state === "SENDING" ? 60_000 : false),
  });

/** POST /v1/admin/notice/test, /send and /stop. Send only queues it: the API sends in batches. Owner only. */
export const useNoticeActions = () => {
  const queryClient = useQueryClient();
  const keep = (notice: AdminNotice) => queryClient.setQueryData(keys.adminNotice, notice);
  const readAgain = () => queryClient.invalidateQueries({ queryKey: keys.adminNotice });
  return {
    test: useMutation({ mutationFn: () => unwrap(api.POST("/v1/admin/notice/test")) }),
    send: useMutation({ mutationFn: (key: string) => unwrap(api.POST("/v1/admin/notice/send", { body: { key } })), onSuccess: keep, onError: readAgain }),
    stop: useMutation({ mutationFn: () => unwrap(api.POST("/v1/admin/notice/stop")), onSuccess: keep, onError: readAgain }),
  };
};

const PAGE = 25;

/** GET /v1/admin/survey/responses: each person's answers, newest first, a page at a time. Owner only. */
export const useAdminResponses = (source: string, onlyWithText: boolean, enabled = true) =>
  useInfiniteQuery({
    queryKey: keys.adminResponses(source, onlyWithText),
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/v1/admin/survey/responses", {
          params: { query: { limit: PAGE, offset: pageParam, ...(source ? { source } : {}), onlyWithText: onlyWithText ? "true" : "false" } },
        }),
      ),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const seen = pages.reduce((n, p) => n + p.items.length, 0);
      return seen < last.total ? seen : undefined;
    },
    enabled,
    retry: 1,
  });
