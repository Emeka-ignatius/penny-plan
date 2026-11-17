"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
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
