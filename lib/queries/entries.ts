"use client";

import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/entries: one page of entries, newest first. `to`/`from` bound the dates; `q` searches note and person; `categoryId` keeps one category. */
export const listEntries = (query: { limit?: number; to?: string; from?: string; q?: string; categoryId?: string } = {}) => unwrap(api.GET("/v1/entries", { params: { query } }));

/** GET /v1/entries/changes: entries added, edited or deleted since a moment, oldest change first. How a phone catches up. */
export const listEntryChanges = (query: { since?: string; cursor?: string; limit?: number }) => unwrap(api.GET("/v1/entries/changes", { params: { query } }));

/**
 * The entries of one category inside a period (dates as the API sent them), for a count and a total that agree with
 * the rest of the Insights page. Reads up to 100, which is far more than a week or a month of one category.
 */
export const useCategoryEntries = (categoryId: string, from: string | undefined, to: string | undefined) =>
  useQuery({
    queryKey: [...keys.derived, "entries-by-category", categoryId, from, to],
    queryFn: () => listEntries({ categoryId, from, to, limit: 100 }),
    enabled: Boolean(from && to),
    retry: 1,
    staleTime: 60_000,
  });
