"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { components } from "@/lib/api/schema";
import { isBusinessSells, type BusinessSells } from "@/lib/business/business-sells";
import { ApiProblem, api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

export type BusinessPeriod = "THIS_WEEK" | "LAST_WEEK" | "THIS_MONTH" | "LAST_MONTH";
/** What a business sells (owner, 29 Dec 2026) is REQUIRED when one is set up (`sells` on create) and can be changed, never cleared. */
export type NewBusiness = components["schemas"]["CreateBusinessRequest"];
export type BusinessChanges = components["schemas"]["UpdateBusinessRequest"];

/** What the business sells, from the server's answer; null for a business set up before it was asked. */
export const businessSells = (business: { sells?: unknown } | null | undefined): BusinessSells | null => {
  const sells = business?.sells;
  return isBusinessSells(sells) ? sells : null;
};
export type BusinessStatementRequest = components["schemas"]["StatementRequestBody"];

export type BusinessState = {
  /** false while the server has Business mode switched off: show no business UI at all */
  available: boolean;
  /** the person's business, or null when they never turned it on. A turned-off one comes back with `paused: true`. */
  business: components["schemas"]["BusinessResponse"] | null;
};

/**
 * GET /v1/business, as one answer. The API says 404 both when the server has the feature off and when this person never turned it on;
 * only the second carries `details.reason: "NOT_TURNED_ON"`. So: a business means on (or paused), that reason means available but not
 * turned on (offer "I run a business"), and any other 404 means not available yet (show nothing). Anything else that goes wrong throws.
 */
export const useBusiness = () =>
  useQuery({
    queryKey: keys.business,
    queryFn: async (): Promise<BusinessState> => {
      try {
        return { available: true, business: await unwrap(api.GET("/v1/business")) };
      } catch (error) {
        if (error instanceof ApiProblem && error.status === 404) {
          const reason = (error.details as { reason?: string } | undefined)?.reason;
          return { available: reason === "NOT_TURNED_ON", business: null };
        }
        throw error;
      }
    },
    retry: 1,
    staleTime: 5 * 60_000,
  });

/** POST /v1/business: turn Business mode on. Their entries stay personal unless they are logged as business entries. */
export const useCreateBusiness = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: NewBusiness) => unwrap(api.POST("/v1/business", { body })),
    onSuccess: (business) => queryClient.setQueryData<BusinessState>(keys.business, { available: true, business }),
  });
};

/**
 * PATCH /v1/business: rename it, change its start date or opening cash, or turn it off and on (`paused`). Turning it off keeps every
 * entry. The business numbers are read again, since the start date and opening cash change them.
 */
export const useUpdateBusiness = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: BusinessChanges) => unwrap(api.PATCH("/v1/business", { body })),
    onSuccess: (business) => {
      queryClient.setQueryData<BusinessState>(keys.business, { available: true, business });
      return queryClient.invalidateQueries({ queryKey: keys.derived });
    },
  });
};

/** GET /v1/business/summary: sales, costs, profit and the cash estimate, worked out on the server. `enabled` stays false until the business is known to be on. */
export const useBusinessSummary = (period: BusinessPeriod, enabled = true) =>
  useQuery({
    queryKey: keys.businessSummary(period),
    queryFn: () => unwrap(api.GET("/v1/business/summary", { params: { query: { period } } })),
    enabled,
    retry: 1,
    staleTime: 60_000,
  });

/** GET /v1/business/entries: one page of the business's own entries, newest first (the personal side of a withdrawal is not among them). */
export const useBusinessEntries = (period: BusinessPeriod, kind: components["schemas"]["EntryResponse"]["businessKind"] = null, enabled = true) =>
  useQuery({
    queryKey: keys.businessEntries(period, kind),
    queryFn: () => unwrap(api.GET("/v1/business/entries", { params: { query: { period, limit: 100, ...(kind && { kind }) } } })),
    enabled,
    retry: 1,
    staleTime: 60_000,
  });

/** POST /v1/business/statements: a PDF of the business's figures for a period, emailed to the address on the account. There is no download. */
export const requestBusinessStatement = (body: BusinessStatementRequest) => unwrap(api.POST("/v1/business/statements", { body }));
