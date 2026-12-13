"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

/** GET /v1/me: who is signed in, their name, language and income pattern. */
export const useMe = () =>
  useQuery({
    queryKey: keys.me,
    queryFn: () => unwrap(api.GET("/v1/me")),
    retry: 1,
  });

export type MeChanges = { name?: string; bankNames?: string[]; toursSeen?: string[]; language?: "EN" | "PCM" | "YO" | "IG" | "HA"; incomePattern?: "DAILY" | "WEEKLY" | "MONTHLY" | "IRREGULAR"; useFor?: "PERSONAL" | "BUSINESS" | "BOTH"; onboarded?: true; timezone?: string };

/** PATCH /v1/me: change the name, language, how money comes in, what they use it for, or time zone, or mark setup as finished. Anything else is refused. */
export const useUpdateMe = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: MeChanges) => unwrap(api.PATCH("/v1/me", { body: changes })),
    // Today's allowance, weeks and months all depend on the time zone, so everything computed from entries is read again.
    onSuccess: () => Promise.all([queryClient.invalidateQueries({ queryKey: keys.me }), queryClient.invalidateQueries({ queryKey: keys.derived })]),
  });
};

/**
 * PATCH /v1/me with just the guided tours already seen (this REPLACES the list: send [] to see them all again). Unlike
 * `useUpdateMe` it leaves everything computed from entries alone, since a tour changes nothing about the money.
 */
export const useSaveToursSeen = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (toursSeen: string[]) => unwrap(api.PATCH("/v1/me", { body: { toursSeen } })),
    onSuccess: (me) => queryClient.setQueryData(keys.me, me),
  });
};
