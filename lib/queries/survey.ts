"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { components } from "@/lib/api/schema";
import { api, unwrap } from "@/lib/query/api";
import { keys } from "@/lib/query/keys";

type Answers = components["schemas"]["SurveyAnswers"];

/** GET /v1/survey: the person's own answers to "Help shape PennyPlan" and how far they got (none, started, done). */
export const loadSurvey = () => unwrap(api.GET("/v1/survey"));

/** PUT /v1/survey: saves answers as the person goes (they are added to what is saved). `done` marks the end. */
export const saveSurvey = (input: { answers: Answers; done?: boolean }) => unwrap(api.PUT("/v1/survey", { body: input }));

/**
 * POST /v1/public/survey: the same survey for someone with no account. The first save returns a `guestId`; sending it back adds to the
 * same answers. No sign-in, so this works outside the signed-in app (no query client needed).
 */
export const saveGuestSurvey = (input: components["schemas"]["GuestSaveRequest"]) => unwrap(api.POST("/v1/public/survey", { body: input }));

export const useSurvey = () =>
  useQuery({
    queryKey: keys.survey,
    queryFn: loadSurvey,
    retry: 1,
    staleTime: 5 * 60_000,
  });

/** The saved picture comes back with every save, and goes straight into the cache, so the Home card is right as soon as the survey ends. */
export function useSaveSurvey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveSurvey,
    onSuccess: (survey) => queryClient.setQueryData(keys.survey, survey),
  });
}
