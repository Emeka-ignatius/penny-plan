"use client";

import { useMemo } from "react";
import { loadDraft, loadGuest, saveGuest, toSend, type SurveyBackend } from "@/components/survey/flow";
import { SurveyFlow } from "@/components/survey/survey-flow";
import { saveGuestSurvey } from "@/lib/queries/survey";

/**
 * The survey for someone with no account. Nothing is read back from the API: this browser remembers its own place (the id the
 * API gave it, what was typed, whether it finished). It works with no query client, because there is no signed-in app around it.
 */
export function GuestSurvey({ founderNumber, source }: { founderNumber: string | undefined; source: string | undefined }) {
  const backend = useMemo<SurveyBackend>(
    () => ({
      load: async () => {
        const memory = loadGuest(localStorage);
        return memory.done ? { done: true, answers: loadDraft(localStorage, "guest") } : null;
      },
      save: async ({ answers, done, contact }) => {
        const memory = loadGuest(localStorage);
        const result = await saveGuestSurvey({
          guestId: memory.guestId,
          answers: toSend(answers),
          contact: contact?.name || contact?.email ? { name: contact.name, email: contact.email } : undefined,
          source,
          done,
          website: contact?.website || undefined,
        });
        saveGuest(localStorage, { ...memory, guestId: result.guestId, ...(contact?.name ? { name: contact.name } : {}), ...(contact?.email ? { email: contact.email } : {}), done: result.status === "done" });
      },
    }),
    [source],
  );
  return <SurveyFlow mode="guest" backend={backend} founderNumber={founderNumber} exitTo="/" />;
}
