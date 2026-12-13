"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { friendlyError } from "@/lib/messages/messages";

/** If the Business report breaks while it is being drawn, say so kindly and offer one button. The business entries on the phone are not touched. */
export default function BusinessReportError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const message = friendlyError({ code: "INTERNAL_SERVER_ERROR" });
  return (
    <main className="mx-auto max-w-reading space-y-4 py-8">
      <h1 className="text-headline-md">{message.title}</h1>
      <p className="text-body-md text-muted-foreground">{message.body}</p>
      <Button size="app" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
