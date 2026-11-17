"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import type { SurveyBackend } from "@/components/survey/flow";
import { SurveyFlow } from "@/components/survey/survey-flow";
import { keys } from "@/lib/query/keys";
import { loadSurvey, saveSurvey } from "@/lib/queries/survey";

/** The survey for someone signed in: the answers belong to their account, and the Home card learns at once that it is done. */
export function MemberSurvey({ founderNumber }: { founderNumber: string | undefined }) {
  const queryClient = useQueryClient();
  const backend = useMemo<SurveyBackend>(
    () => ({
      load: async () => {
        const saved = await loadSurvey();
        return { done: saved.status === "done", answers: saved.answers };
      },
      save: async ({ answers, done }) => {
        queryClient.setQueryData(keys.survey, await saveSurvey({ answers, done }));
      },
    }),
    [queryClient],
  );
  return <SurveyFlow mode="member" backend={backend} founderNumber={founderNumber} exitTo="/app" />;
}
