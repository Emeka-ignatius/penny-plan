"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

export type ConsentPurpose = "TERMS" | "PRIVACY" | "MARKETING" | "AI_PROCESSING" | "WHATSAPP_MESSAGING" | "ORG_SHARING";

/** GET /v1/me/consents: one entry per purpose. Nothing is agreed to until the person says yes. */
export const useConsents = () =>
  useQuery({
    queryKey: keys.consents,
    queryFn: () => unwrap(api.GET("/v1/me/consents")),
    retry: 1,
    staleTime: 5 * 60_000,
  });

/** PUT /v1/me/consents/{purpose}: say yes or no to one thing. Recorded with a version, so it can be shown later. */
export const useSetConsent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ purpose, granted }: { purpose: ConsentPurpose; granted: boolean }) => unwrap(api.PUT("/v1/me/consents/{purpose}", { params: { path: { purpose } }, body: { granted, version: "2026-10" } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.consents }),
  });
};
