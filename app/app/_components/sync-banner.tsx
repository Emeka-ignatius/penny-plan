"use client";

import { TriangleAlert, WifiOff } from "lucide-react";
import { useApp } from "@/app/app/_components/app-provider";
import { buttonVariants } from "@/components/ui/button";
import { friendlyError } from "@/lib/messages/messages";

/**
 * The slim strip under the top bar (DESIGN.md, States). Offline is an amber note, not an alarm: logging keeps working
 * and the count shows what is waiting. A signed-out session keeps every entry and offers one clear button.
 */
export function SyncBanner() {
  const { copy, lang, diary } = useApp();
  const { online, sync, outcome, counts } = diary;

  let message: { title: string; body: string; signIn?: boolean } | null = null;
  if (sync === "needs-signin") {
    const m = friendlyError({ code: "SESSION_EXPIRED" }, lang);
    message = { title: m.title, body: m.body, signIn: true };
  } else if (sync === "blocked" && outcome?.state === "blocked") {
    const m = friendlyError(outcome.error, lang);
    message = { title: m.title, body: m.body };
  } else if (!online) {
    const m = friendlyError({ offline: true }, lang);
    message = { title: m.title, body: counts.pending > 0 ? copy.waitingToSend(counts.pending) : m.body };
  }
  if (!message) return null;

  const Icon = message.signIn ? TriangleAlert : WifiOff;
  return (
    <div role="status" aria-live="polite" className="bg-pp-warning-container px-4 py-3 text-pp-ink">
      <div className="mx-auto flex max-w-content items-start gap-3">
        <Icon aria-hidden size={22} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pp-warning" />
        <div className="min-w-0 flex-1">
          <p className="text-label-md">{message.title}</p>
          <p className="text-body-sm">{message.body}</p>
          {message.signIn && (
            <a href="/auth/login?returnTo=/app" className={buttonVariants({ size: "app" }) + " mt-2"}>
              {copy.signInAgain}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
