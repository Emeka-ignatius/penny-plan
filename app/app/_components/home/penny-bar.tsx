"use client";

import { ArrowRight, ClipboardPaste, Mic, Sparkle, Square } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useApp } from "@/app/app/_components/app-provider";
import { useCategories } from "@/lib/queries/categories";
import { useSpeakCapture } from "@/app/app/_lib/use-speak-capture";
import { formatElapsed } from "@/app/app/_lib/voice";
import { appendChip, quickChips } from "@/app/app/_lib/home/quick-chips";

const MAX_CHARS = 500; // the API's limit for one message

/**
 * The one smart input (DESIGN.md signature element). Type it the way you say it and press Log it: the words open the
 * Add sheet already read. Under the bar, quick chips built from your own habits add words with one tap. Paste fills
 * the bar from your clipboard (a bank alert, a message from a friend); you check it before anything is saved.
 */
export function PennyBar() {
  const { copy, diary, openAdd } = useApp();
  // A voice note already read by the API opens the Add sheet straight on its card.
  const speak = useSpeakCapture((capture) => openAdd({ capture }));
  const { nameOf } = useCategories();
  const inputId = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [example, setExample] = useState(0);
  const [pasteProblem, setPasteProblem] = useState(false);

  const chips = useMemo(() => quickChips(diary.entries, (id) => nameOf(id)), [diary.entries, nameOf]);

  // Rotate the example slowly; stop when the person is typing, the tab is hidden, or they prefer less motion.
  useEffect(() => {
    if (text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => document.visibilityState === "visible" && setExample((n) => (n + 1) % copy.pennyExamples.length), 4000);
    return () => clearInterval(timer);
  }, [text, copy.pennyExamples.length]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const typed = text.trim();
    setText("");
    openAdd(typed || undefined);
  };

  async function paste() {
    setPasteProblem(false);
    try {
      const pasted = (await navigator.clipboard.readText()).trim();
      if (pasted) setText(pasted.slice(0, MAX_CHARS));
      inputRef.current?.focus();
    } catch {
      // Blocked or not allowed: say how to do it by hand, calmly.
      setPasteProblem(true);
      inputRef.current?.focus();
    }
  }

  return (
    <Card className="rounded-pp-lg p-3 shadow-none sm:p-4">
      <form onSubmit={submit} className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1 focus-within:ring-2 focus-within:ring-ring sm:px-2">
            <Sparkle aria-hidden size={26} strokeWidth={1.75} className="shrink-0 text-primary" fill="currentColor" fillOpacity={0.2} />
            <Label htmlFor={inputId} className="sr-only">
              {copy.pennyLabel}
            </Label>
            <textarea id={inputId} ref={inputRef} rows={2} value={text} onChange={(e) => setText(e.target.value.replace(/\s*[\r\n]+\s*/g, " "))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} maxLength={MAX_CHARS} placeholder={`${copy.pennyLabel} Try "${copy.pennyExamples[example]}"`} autoComplete="off" enterKeyHint="go" className="min-h-12 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-body-lg leading-snug outline-none placeholder:text-muted-foreground sm:h-12 sm:py-3" />
          </div>
          <div className="flex min-w-0 gap-2">
            <Button type="button" variant="outline" size="app" onClick={() => void speak.toggle()} loading={speak.reading} aria-pressed={speak.state === "recording"} className={`h-12 min-w-0 px-3 font-semibold sm:px-5 ${speak.state === "recording" ? "border-primary bg-pp-brand-container text-pp-on-brand-container" : "bg-muted"}`}>
              {speak.state === "recording" ? <Square aria-hidden size={16} strokeWidth={2} fill="currentColor" /> : <Mic aria-hidden strokeWidth={1.75} />}
              {speak.state === "recording" ? copy.speakDone : copy.speakLabel}
            </Button>
            <Button type="button" variant="outline" size="app" onClick={() => void paste()} className="h-12 min-w-0 bg-muted px-3 font-semibold sm:px-5">
              <ClipboardPaste aria-hidden strokeWidth={1.75} />
              {copy.pasteLabel}
            </Button>
            <Button type="submit" size="app" className="h-12 min-w-0 flex-1 px-3 sm:flex-none sm:px-6">
              {copy.logIt}
              <ArrowRight aria-hidden strokeWidth={2} />
            </Button>
          </div>
        </div>

        {(speak.state === "recording" || speak.reading) && (
          <p role="status" aria-live="polite" className="text-body-sm font-semibold text-pp-brand">
            {speak.reading ? copy.readingVoice : copy.listening(formatElapsed(speak.seconds))}
          </p>
        )}

        {speak.problem && (
          <div role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
            <p className="text-label-md">{speak.problem.title}</p>
            <p>{speak.problem.body}</p>
          </div>
        )}

        {pasteProblem && (
          <p role="status" className="text-body-sm text-pp-warning">
            {copy.pasteBlocked}
          </p>
        )}

        <div role="group" aria-label={copy.chipsLabel} className="flex flex-wrap items-center gap-2">
          <span className="text-label-sm text-muted-foreground">{copy.chipsLabel}</span>
          {chips.map((chip) => (
            <Button
              key={chip.id}
              type="button"
              variant="ghost"
              onClick={() => {
                setText((t) => appendChip(t, chip));
                inputRef.current?.focus();
              }}
              className="h-9 rounded-full bg-muted px-3 text-label-md hover:bg-muted/70"
            >
              {chip.label}
            </Button>
          ))}
        </div>
      </form>
      {speak.dialog}
    </Card>
  );
}
