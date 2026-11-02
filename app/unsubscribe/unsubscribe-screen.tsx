"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type State = "ask" | "busy" | "done" | "bad" | "failed";

/** Stops every reminder email for the person the link was made for. Plain words; the way back is in Settings. */
export function UnsubscribeScreen({ token }: { token: string }) {
  const [state, setState] = useState<State>(token ? "ask" : "bad");

  async function stop() {
    setState("busy");
    try {
      const res = await fetch(`/api/proxy/v1/notifications/email-unsubscribe?t=${encodeURIComponent(token)}`, { method: "POST" });
      setState(res.ok ? "done" : res.status === 400 ? "bad" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md items-center px-4 py-10">
      <Card className="w-full space-y-4 rounded-pp-lg p-6 shadow-none">
        <p className="text-title-sm font-bold text-pp-brand">PennyPlan</p>
        {state === "done" ? (
          <>
            <h1 className="text-title-md font-semibold">No more reminder emails</h1>
            <p className="text-body-md text-pp-ink-muted">We will not email you reminders again. Changed your mind? Turn them back on any time in Settings, then Notifications.</p>
            <Button asChild size="app" block>
              <Link href="/app/settings/notifications">Open Settings</Link>
            </Button>
          </>
        ) : state === "bad" ? (
          <>
            <h1 className="text-title-md font-semibold">This link no longer works</h1>
            <p className="text-body-md text-pp-ink-muted">You can stop these emails yourself in PennyPlan: Settings, then Notifications.</p>
            <Button asChild size="app" block>
              <Link href="/app/settings/notifications">Open Settings</Link>
            </Button>
          </>
        ) : (
          <>
            <h1 className="text-title-md font-semibold">Stop these emails?</h1>
            <p className="text-body-md text-pp-ink-muted">You will stop getting PennyPlan reminder and weekly summary emails. Your notes stay safe, and you can turn the emails back on in Settings.</p>
            {state === "failed" && (
              <p role="alert" className="text-body-sm text-pp-warning">
                That did not work. Please try again.
              </p>
            )}
            <Button type="button" size="app" block loading={state === "busy"} onClick={() => void stop()}>
              Stop these emails
            </Button>
            <Button asChild size="app" block variant="secondary">
              <Link href="/app">Keep them</Link>
            </Button>
          </>
        )}
      </Card>
    </main>
  );
}
