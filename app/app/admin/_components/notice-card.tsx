"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminCopy } from "@/lib/messages/admin-copy";
import { useAdminNotice, useNoticeActions, type AdminNotice } from "@/lib/queries/admin";
import { longDate, noticeDays, noticeProblem } from "../_lib/notice";

const copy = adminCopy.notice;

export type NoticeViewProps = {
  notice: AdminNotice;
  /** the second step before the send: this cannot be taken back */
  confirming: boolean;
  busy: "test" | "send" | "stop" | null;
  /** one line about what just happened */
  message: string | null;
  onTest: () => void;
  onAsk: () => void;
  onCancel: () => void;
  onSend: () => void;
  onStop: () => void;
};

/** How the Terms and Privacy Policy notice stands, and the buttons that fit that moment. */
export function NoticeView({ notice, confirming, busy, message, onTest, onAsk, onCancel, onSend, onStop }: NoticeViewProps) {
  const { state, blocked, recipients, sent, failed, withoutEmail, perDay } = notice;
  const left = Math.max(0, recipients - sent - failed);
  const canSend = (state === "NOT_SENT" || state === "STOPPED") && !blocked && left > 0;
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-title-sm">{notice.subject}</p>
        <p className="text-body-sm text-pp-ink-muted">{copy.applies(longDate(notice.effectiveOn))}</p>
      </div>

      <details className="rounded-pp-md border border-pp-outline">
        <summary className="flex min-h-12 cursor-pointer items-center px-3 text-body-md">{copy.read}</summary>
        <p className="whitespace-pre-wrap break-words border-t border-pp-outline p-3 text-body-sm">{notice.preview}</p>
      </details>

      <div role="status" className="space-y-1 text-body-md">
        {state === "NOT_SENT" && <p>{copy.willReach(recipients)}</p>}
        {state === "SENDING" && <p>{copy.sending(sent, recipients)}</p>}
        {state === "STOPPED" && <p>{copy.stopped(sent, recipients)}</p>}
        {state === "SENT" && <p>{copy.sent(sent)}</p>}
        {(state === "SENDING" || state === "STOPPED") && (
          <div role="progressbar" aria-label={copy.title} aria-valuenow={sent} aria-valuemin={0} aria-valuemax={recipients} className="h-2 overflow-hidden rounded-full bg-pp-sunken">
            <div className="h-full bg-pp-brand" style={{ width: `${Math.min(100, (sent / Math.max(1, recipients)) * 100)}%` }} />
          </div>
        )}
        {state === "SENDING" && <p className="text-body-sm text-pp-ink-muted">{copy.pace(perDay, noticeDays(left, perDay))}</p>}
        {failed > 0 && <p className="text-body-sm text-pp-ink-muted">{copy.unreached(failed)}</p>}
        {withoutEmail > 0 && <p className="text-body-sm text-pp-ink-muted">{copy.withoutEmail(withoutEmail)}</p>}
        {blocked && state !== "SENT" && <p className="text-pp-ink">{blocked === "EMAIL_OFF" ? copy.emailOff : copy.tooLate(longDate(notice.effectiveOn))}</p>}
      </div>

      {confirming && canSend ? (
        <div className="space-y-3 rounded-pp-md bg-pp-sunken p-4">
          <p className="text-title-sm">{copy.confirmTitle(left)}</p>
          <p className="text-body-md text-pp-ink-muted">{copy.confirmBody(perDay, noticeDays(left, perDay))}</p>
          <div className="flex flex-wrap gap-2">
            <Button className="min-h-12" disabled={busy !== null} onClick={onSend}>
              {busy === "send" ? copy.starting : copy.confirmYes(left)}
            </Button>
            <Button className="min-h-12" variant="outline" disabled={busy !== null} onClick={onCancel}>
              {copy.confirmNo}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {canSend && (
            <Button className="min-h-12" disabled={busy !== null} onClick={onAsk}>
              {state === "STOPPED" ? copy.carryOn : copy.sendAll}
            </Button>
          )}
          {state === "SENDING" && (
            <Button className="min-h-12" variant="outline" disabled={busy !== null} onClick={onStop}>
              {busy === "stop" ? copy.stopping : copy.stop}
            </Button>
          )}
          {state !== "SENT" && blocked !== "EMAIL_OFF" && (
            <Button className="min-h-12" variant="outline" disabled={busy !== null} onClick={onTest}>
              {busy === "test" ? copy.testing : copy.test}
            </Button>
          )}
        </div>
      )}

      {message && (
        <p role="status" className="text-body-md">
          {message}
        </p>
      )}
    </div>
  );
}

export function NoticeCard() {
  const notice = useAdminNotice();
  const { test, send, stop } = useNoticeActions();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (notice.isError && !notice.data) {
    return (
      <div role="status" className="flex flex-wrap items-center gap-3 text-body-md text-pp-ink-muted">
        {adminCopy.loadFailed}
        <Button size="sm" variant="outline" onClick={() => void notice.refetch()}>
          {adminCopy.retry}
        </Button>
      </div>
    );
  }
  if (!notice.data) return <Skeleton className="h-24 w-full" />;

  const data = notice.data;
  const failed = (problem: unknown) => setMessage(noticeProblem(problem));
  return (
    <NoticeView
      notice={data}
      confirming={confirming}
      busy={test.isPending ? "test" : send.isPending ? "send" : stop.isPending ? "stop" : null}
      message={message}
      onTest={() => {
        setMessage(null);
        test.mutate(undefined, { onSuccess: () => setMessage(copy.testSent), onError: failed });
      }}
      onAsk={() => {
        setMessage(null);
        setConfirming(true);
      }}
      onCancel={() => setConfirming(false)}
      onSend={() => {
        setMessage(null);
        send.mutate(data.key, { onSuccess: () => setMessage(copy.started), onError: failed, onSettled: () => setConfirming(false) });
      }}
      onStop={() => {
        setMessage(null);
        stop.mutate(undefined, { onError: failed });
      }}
    />
  );
}
