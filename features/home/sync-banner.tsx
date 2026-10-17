"use client";

import { homeCopy } from "@/lib/messages/copy";
import { friendlyError, type Lang } from "@/lib/messages/messages";
import type { OutboxCounts } from "@/features/offline-sync/outbox";
import type { SyncOutcome } from "@/features/offline-sync/sync";
import type { SyncState } from "./use-diary";

interface Props {
  lang: Lang;
  online: boolean;
  sync: SyncState;
  outcome: SyncOutcome | null;
  counts: OutboxCounts;
}

/** One calm line about where the person's entries stand. Offline is a normal state here, not an alarm. */
export function SyncBanner({ lang, online, sync, outcome, counts }: Props) {
  const copy = homeCopy(lang);

  let message: { title?: string; body: string; action?: "sign-in" } | null = null;
  if (sync === "needs-signin") {
    const m = friendlyError({ code: "SESSION_EXPIRED" }, lang);
    message = { title: m.title, body: m.body, action: "sign-in" };
  } else if (sync === "blocked" && outcome?.state === "blocked") {
    const m = friendlyError(outcome.error, lang);
    message = { title: m.title, body: m.body };
  } else if (!online) {
    const m = friendlyError({ offline: true }, lang);
    message = { title: m.title, body: counts.pending > 0 ? copy.waitingToSend(counts.pending) : m.body };
  } else if (counts.pending > 0) {
    message = { body: copy.waitingToSend(counts.pending) };
  }

  return (
    <div aria-live="polite" role="status">
      {message ? (
        <div className="rounded-md bg-muted p-3 text-sm">
          {message.title && <p className="font-medium">{message.title}</p>}
          <p>{message.body}</p>
          {message.action === "sign-in" && (
            <a href="/auth/login?returnTo=/app" className="mt-2 inline-flex h-12 items-center rounded-md bg-primary px-4 text-base font-medium text-primary-foreground">
              {copy.signInAgain}
            </a>
          )}
        </div>
      ) : sync === "synced" || sync === "nothing" ? (
        <p className="text-sm text-muted-foreground">{copy.allSaved}</p>
      ) : null}
    </div>
  );
}
