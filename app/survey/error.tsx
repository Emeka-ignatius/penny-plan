"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { friendlyError } from "@/lib/messages/messages";

/** If the survey cannot be drawn, say so kindly. Answers already given are kept on the phone and are still there after a retry. */
export default function PublicSurveyError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const message = friendlyError({ code: "INTERNAL_SERVER_ERROR" });
  return (
    <main className="mx-auto max-w-reading space-y-4 px-6 py-10">
      <h1 className="text-headline-md">{message.title}</h1>
      <p className="text-body-md text-white/70">{message.body}</p>
      <Button size="app" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
