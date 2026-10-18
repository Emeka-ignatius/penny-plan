"use client";

import { Sparkle } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { useApp } from "@/app/app/_components/app-provider";
import { useCategories } from "@/lib/queries/categories";
import { createEntry } from "@/lib/offline-sync/outbox";
import { useAnnounceSaved } from "./use-announce-saved";
import { readText } from "@/lib/queries/capture";
import { ApiProblem } from "@/lib/query/api";
import { parseNairaInput } from "@/lib/money";
import { friendlyError, type FriendlyMessage } from "@/lib/messages/messages";
import { cn } from "@/lib/utils";
import { CategoryGrid } from "./category-grid";
import { AmountField, CategoryChip, NoteField, TypeToggle } from "./entry-fields";
import { draftFromCapture, offlineDraft, type Draft } from "../../_lib/draft";

type Step = "type" | "confirm" | "category";

const sameDay = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

/** The Add sheet: type it the way you say it, check the card, save. Works with no signal. */
export function AddEntrySheet() {
  const { copy, lang, diary, addOpen, addSeed, addCapture, closeSheet } = useApp();
  const announceSaved = useAnnounceSaved();
  const { nameOf } = useCategories();

  const [step, setStep] = useState<Step>("type");
  const [text, setText] = useState("");
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [problem, setProblem] = useState<FriendlyMessage | null>(null);
  const [amountProblem, setAmountProblem] = useState<string | null>(null);

  const reset = () => {
    setStep("type");
    setText("");
    setDraft(null);
    setProblem(null);
    setAmountProblem(null);
  };

  const read = async (typedRaw: string) => {
    const typed = typedRaw.trim();
    if (!typed || reading) return;
    setReading(true);
    setProblem(null);
    try {
      const capture = await readText(typed);
      const next = draftFromCapture(capture);
      if (!next) return setProblem({ title: "Add an amount", body: copy.noAmount, next: "fix", tone: "info" });
      setDraft(next);
      setStep("confirm");
    } catch (error) {
      // The server answered with a problem (signed out, busy): say so kindly. What they typed stays in the box.
      if (error instanceof ApiProblem && !error.offline) return setProblem(friendlyError(error, lang));
      // No signal. We cannot read it for them, so give a simple form with what they typed, and say so.
      setDraft(offlineDraft(typed));
      setStep("confirm");
    } finally {
      setReading(false);
    }
  };

  // Opening from the Penny Bar on Home brings the typed words along and reads them straight away.
  useEffect(() => {
    if (!addOpen) return reset();
    if (addCapture) {
      // A voice note the API has already read: go straight to the card. If no amount was heard, keep the words to fix.
      const heard = draftFromCapture(addCapture);
      if (heard) {
        setDraft(heard);
        setStep("confirm");
      } else {
        setText(addCapture.transcript ?? "");
        setProblem({ title: "Add an amount", body: copy.heardNoAmount(addCapture.transcript ?? ""), next: "fix", tone: "info" });
      }
      return;
    }
    if (addSeed) {
      setText(addSeed);
      void read(addSeed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addOpen, addCapture]);

  const onRead = (e: FormEvent) => {
    e.preventDefault();
    void read(text);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft || saving) return;
    const parsed = parseNairaInput(draft.amountText);
    if (!parsed.ok) return setAmountProblem({ empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[parsed.reason]);
    setAmountProblem(null);
    setSaving(true);
    try {
      const entry = await createEntry(diary.db, { type: draft.type, amountKobo: parsed.kobo, occurredAt: draft.occurredAt, categoryId: draft.categoryId, accountId: draft.accountId, note: draft.note, counterparty: draft.counterparty, confidence: draft.confidence });
      const captureId = draft.captureId;
      closeSheet();
      void announceSaved(entry.id, { captureId });
    } catch {
      setProblem({ title: "We couldn't save that", body: "Please check the amount and try again.", next: "fix", tone: "info" });
    } finally {
      setSaving(false);
    }
  }

  const title = step === "category" ? copy.chooseCategory : step === "confirm" ? copy.checkTitle : copy.addTitle;
  const categoryName = draft ? (nameOf(draft.categoryId) ?? draft.categoryName) : null;

  return (
    <ResponsiveSheet open={addOpen} onClose={closeSheet} title={title} description={step === "type" ? copy.addHint : undefined}>
      {step === "type" && (
        <form onSubmit={onRead} className="space-y-4 pt-2">
          <div className="flex items-center gap-2 rounded-pp-lg border border-pp-outline bg-pp-surface px-4 focus-within:ring-2 focus-within:ring-pp-brand">
            <Sparkle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-pp-brand" fill="currentColor" fillOpacity={0.2} />
            <label htmlFor="add-text" className="sr-only">
              {copy.pennyLabel}
            </label>
            <input id="add-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={copy.pennyExamples[0]} autoComplete="off" enterKeyHint="go" disabled={reading} autoFocus className="h-14 min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-pp-ink-subtle" />
          </div>
          <Button size="app" type="submit" block loading={reading} disabled={!text.trim()}>
            {reading ? copy.quickBusy : copy.quickButton}
          </Button>
        </form>
      )}

      {step === "confirm" && draft && (
        <form onSubmit={save} className="space-y-4 pt-2">
          {draft.offline && (
            <p role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
              {copy.offlineDraft}
            </p>
          )}
          {draft.transcript && (
            <p className="rounded-pp-md bg-muted p-3 text-body-sm">
              <span className="font-semibold">{copy.heardLabel}</span> “{draft.transcript}”
            </p>
          )}
          <div className={cn("space-y-4 rounded-pp-lg border bg-pp-surface p-4", draft.uncertain ? "border-pp-warning" : "border-pp-outline")}>
            {draft.uncertain && <p className="text-label-md text-pp-warning">{copy.checkThis}</p>}
            <TypeToggle value={draft.type} onChange={(t) => setDraft({ ...draft, type: t, ...(t !== draft.type && { categoryId: null, categoryName: null }) })} />
            <AmountField value={draft.amountText} onChange={(v) => setDraft({ ...draft, amountText: v })} problem={amountProblem} autoFocus={draft.offline} />
            <CategoryChip categoryId={draft.categoryId} name={categoryName} type={draft.type} onClick={() => setStep("category")} />
            <p className="text-body-sm text-pp-ink-muted">{sameDay(draft.occurredAt) ? copy.dateToday : new Date(draft.occurredAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</p>
            {draft.reasons.length > 0 && (
              <ul className="list-disc space-y-1 rounded-pp-md bg-pp-warning-container p-3 pl-7 text-body-sm">
                {draft.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
            <NoteField value={draft.note} onChange={(v) => setDraft({ ...draft, note: v })} />
          </div>
          <div className="grid gap-2">
            <Button size="app" type="submit" block loading={saving}>
              {saving ? copy.saving : copy.save}
            </Button>
            <Button size="app" type="button" variant="ghost" block onClick={reset} disabled={saving}>
              {copy.cancel}
            </Button>
          </div>
        </form>
      )}

      {step === "category" && draft && (
        <div className="space-y-3 pt-2">
          <CategoryGrid
            type={draft.type}
            selectedId={draft.categoryId}
            onPick={(id, name) => {
              setDraft({ ...draft, categoryId: id, categoryName: name });
              setStep("confirm");
            }}
          />
          <Button size="app" type="button" variant="ghost" block onClick={() => setStep("confirm")}>
            {copy.back}
          </Button>
        </div>
      )}

      {problem && (
        <div role="status" className="mt-4 rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
          <p className="text-label-md">{problem.title}</p>
          <p>{problem.body}</p>
          {problem.next === "sign-in" && (
            <a href="/auth/login?returnTo=/app" className="mt-2 inline-flex h-12 items-center rounded-pp-md bg-pp-brand px-4 text-label-lg text-pp-on-brand">
              {copy.signInAgain}
            </a>
          )}
        </div>
      )}
    </ResponsiveSheet>
  );
}
