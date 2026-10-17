"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createApiClient } from "@/lib/api";
import { parseNairaInput } from "@/lib/money";
import { homeCopy } from "@/lib/messages/copy";
import { friendlyError, type FriendlyMessage, type Lang } from "@/lib/messages/messages";
import type { PennyPlanDb } from "@/features/offline-sync/db";
import { createEntry, removeEntry } from "@/features/offline-sync/outbox";
import type { SyncOutcome } from "@/features/offline-sync/sync";

interface Draft {
  captureId: string | null;
  amountText: string;
  type: "EXPENSE" | "INCOME";
  categoryId: string | null;
  categoryName: string | null;
  accountId: string | null;
  occurredAt: string;
  note: string;
  counterparty: string | null;
  confidence: number | null;
  reasons: string[];
  offline: boolean;
}

interface Props {
  db: PennyPlanDb;
  lang: Lang;
  onChanged: () => Promise<void> | void;
  runSync: () => Promise<SyncOutcome | undefined>;
}

const UNDO_WINDOW_MS = 10_000;

/** The first number a person typed, used only when we cannot reach the server to read it properly. */
const firstAmount = (text: string) => /\d[\d,]*(?:\.\d{1,2})?\s*[km]?\b/i.exec(text)?.[0] ?? "";

const sameDay = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

export function QuickEntry({ db, lang, onChanged, runSync }: Props) {
  const copy = homeCopy(lang);
  const api = useRef(createApiClient()).current;
  const [text, setText] = useState("");
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [problem, setProblem] = useState<FriendlyMessage | null>(null);
  const [amountProblem, setAmountProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ id: string; confirmed: boolean } | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (undoTimer.current && clearTimeout(undoTimer.current)), []);

  const plainProblem = (body: string, title = "Let's check that"): FriendlyMessage => ({ title, body, next: "fix", tone: "info" });

  async function read(e: FormEvent) {
    e.preventDefault();
    const typed = text.trim();
    if (!typed || reading) return;
    setReading(true);
    setProblem(null);
    setSaved(null);
    try {
      const res = await api.POST("/v1/capture/text", { body: { text: typed } });
      if (res.response.status === 401) return setProblem(friendlyError({ code: "SESSION_EXPIRED" }, lang)); // what they typed stays in the box
      if (!res.response.ok || !res.data) return setProblem(friendlyError(res.error, lang));
      const d = res.data.draft;
      if (!d.canSave || d.amountKobo === null) return setProblem(plainProblem(copy.noAmount, "Add an amount"));
      setDraft({
        captureId: res.data.id,
        amountText: String(d.amountKobo / 100),
        type: d.type,
        categoryId: d.category?.id ?? null,
        categoryName: d.category?.name ?? null,
        accountId: d.accountId,
        occurredAt: d.occurredAt,
        note: d.note ?? "",
        counterparty: d.counterparty,
        confidence: d.confidence,
        reasons: d.reasons,
        offline: false,
      });
    } catch {
      // No signal. We cannot read it for them, so give a simple form with what they typed, and say so.
      setDraft({
        captureId: null,
        amountText: firstAmount(typed),
        type: "EXPENSE",
        categoryId: null,
        categoryName: null,
        accountId: null,
        occurredAt: new Date().toISOString(),
        note: typed,
        counterparty: null,
        confidence: null,
        reasons: [],
        offline: true,
      });
    } finally {
      setReading(false);
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft || saving) return;
    const parsed = parseNairaInput(draft.amountText);
    if (!parsed.ok) {
      setAmountProblem({ empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[parsed.reason]);
      return;
    }
    setAmountProblem(null);
    setSaving(true);
    try {
      const entry = await createEntry(db, {
        type: draft.type,
        amountKobo: parsed.kobo,
        occurredAt: draft.occurredAt,
        categoryId: draft.categoryId,
        accountId: draft.accountId,
        note: draft.note,
        counterparty: draft.counterparty,
        confidence: draft.confidence,
      });
      const captureId = draft.captureId;
      setDraft(null);
      setText("");
      setSaved({ id: entry.id, confirmed: false });
      undoTimer.current = setTimeout(() => setSaved(null), UNDO_WINDOW_MS);
      await onChanged();
      // The entry is already safe on the phone. Now send it, and tell the server it matched the draft.
      const outcome = await runSync();
      if (outcome?.state === "synced") {
        setSaved((s) => (s && s.id === entry.id ? { ...s, confirmed: true } : s));
        if (captureId) void api.POST("/v1/capture/{id}/confirm", { params: { path: { id: captureId } }, body: { entryId: entry.id } }).catch(() => undefined);
      }
    } catch {
      setProblem(plainProblem("Please check the amount and try again.", "We couldn't save that"));
    } finally {
      setSaving(false);
    }
  }

  async function undo() {
    if (!saved) return;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    await removeEntry(db, saved.id);
    setSaved(null);
    await onChanged();
    void runSync();
  }

  const field = "h-12 text-base";

  return (
    <section aria-labelledby="quick-title" className="rounded-xl border bg-card p-4 shadow-sm">
      {!draft && (
        <form onSubmit={read} className="space-y-3">
          <label id="quick-title" htmlFor="quick-text" className="block text-base font-medium">
            {copy.quickLabel}
          </label>
          <Input id="quick-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={copy.quickPlaceholder} className={field} autoComplete="off" enterKeyHint="go" disabled={reading} />
          <Button type="submit" className="h-12 w-full text-base" disabled={reading || !text.trim()}>
            {reading ? copy.quickBusy : copy.quickButton}
          </Button>
        </form>
      )}

      {draft && (
        <form onSubmit={save} className="space-y-4">
          <h2 id="quick-title" className="text-base font-medium">
            {copy.checkTitle}
          </h2>
          {draft.offline && (
            <p role="status" className="rounded-md bg-muted p-3 text-sm">
              {copy.offlineDraft}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Type">
            {(["EXPENSE", "INCOME"] as const).map((t) => (
              <Button key={t} type="button" variant={draft.type === t ? "default" : "outline"} aria-pressed={draft.type === t} className="h-12 text-base" onClick={() => setDraft({ ...draft, type: t })}>
                {t === "EXPENSE" ? copy.spent : copy.received}
              </Button>
            ))}
          </div>

          <div className="space-y-1">
            <label htmlFor="quick-amount" className="text-sm font-medium">
              {copy.amountLabel}
            </label>
            <Input id="quick-amount" inputMode="decimal" value={draft.amountText} onChange={(e) => setDraft({ ...draft, amountText: e.target.value })} className={field} aria-invalid={!!amountProblem} aria-describedby={amountProblem ? "quick-amount-problem" : undefined} autoFocus={draft.offline} />
            {amountProblem && (
              <p id="quick-amount-problem" role="alert" className="text-sm text-amber-700 dark:text-amber-400">
                {amountProblem}
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-muted-foreground">{draft.categoryName ? "Category" : " "}</dt>
              <dd className="font-medium">{draft.categoryName ?? copy.noCategory}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Date</dt>
              <dd className="font-medium">{sameDay(draft.occurredAt) ? copy.dateToday : new Date(draft.occurredAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</dd>
            </div>
          </dl>

          {draft.reasons.length > 0 && (
            <ul className="list-disc space-y-1 rounded-md bg-muted p-3 pl-7 text-sm">
              {draft.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}

          <div className="space-y-1">
            <label htmlFor="quick-note" className="text-sm font-medium">
              {copy.noteLabel}
            </label>
            <Input id="quick-note" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} className={field} maxLength={200} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" className="h-12 text-base" onClick={() => (setDraft(null), setAmountProblem(null))} disabled={saving}>
              {copy.cancel}
            </Button>
            <Button type="submit" className="h-12 text-base" disabled={saving}>
              {saving ? copy.saving : copy.save}
            </Button>
          </div>
        </form>
      )}

      {problem && (
        <div role="status" className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
          <p className="font-medium">{problem.title}</p>
          <p>{problem.body}</p>
          {problem.next === "sign-in" && (
            <a href="/auth/login?returnTo=/app" className="mt-2 inline-flex h-12 items-center rounded-md bg-primary px-4 text-base font-medium text-primary-foreground">
              {copy.signInAgain}
            </a>
          )}
        </div>
      )}

      {saved && (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-md bg-emerald-50 p-3 text-sm text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100">
          <span className="font-medium">{saved.confirmed ? copy.saved : copy.savedOnPhone}</span>
          <Button type="button" variant="outline" className="h-12 px-5 text-base" onClick={undo}>
            {copy.undo}
          </Button>
        </div>
      )}
    </section>
  );
}
