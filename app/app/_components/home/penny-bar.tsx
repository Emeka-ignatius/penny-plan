"use client";

import { ArrowRight, ClipboardPaste, Mic, Sparkle, Square } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useApp } from "@/app/app/_components/app-provider";
import { useCategories } from "@/lib/queries/categories";
import { friendlyError, kindWords, type FriendlyMessage } from "@/lib/messages/messages";
import { sendVoice } from "@/lib/queries/capture";
import { useAiConsent } from "@/app/app/_components/ai-consent";
import { MicError, useVoiceRecorder, type Recording } from "@/app/app/_lib/use-voice-recorder";
import { fileNameFor, formatElapsed } from "@/app/app/_lib/voice";
import { appendChip, quickChips } from "@/app/app/_lib/home/quick-chips";

const MAX_CHARS = 500; // the API's limit for one message

/**
 * The one smart input (DESIGN.md signature element). Type it the way you say it and press Log it: the words open the
 * Add sheet already read. Under the bar, quick chips built from your own habits add words with one tap. Paste fills
 * the bar from your clipboard (a bank alert, a message from a friend); you check it before anything is saved.
 */
export function PennyBar() {
  const { copy, lang, diary, openAdd } = useApp();
  const recorder = useVoiceRecorder();
  const { ensure: ensureConsent, dialog: consentDialog } = useAiConsent();
  const [readingVoice, setReadingVoice] = useState(false);
  const [voiceProblem, setVoiceProblem] = useState<FriendlyMessage | null>(null);
  const { nameOf } = useCategories();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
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

  /** A finished recording goes to the API to be turned into the same card typing gives. */
  async function onRecorded(recording: Recording) {
    if (recording.tooShort) return setVoiceProblem(kindWords("micTooShort", lang));
    setReadingVoice(true);
    try {
      const capture = await sendVoice(recording.blob, fileNameFor(recording.mimeType));
      openAdd({ capture });
    } catch (error) {
      setVoiceProblem(friendlyError(error, lang));
    } finally {
      setReadingVoice(false);
    }
  }

  /** Tap once to start, tap again (or wait 20 seconds) to finish. Voice needs a connection and the person's agreement. */
  async function toggleSpeak() {
    if (recorder.state === "recording") return recorder.stop();
    if (recorder.state === "starting" || readingVoice) return;
    setVoiceProblem(null);
    if (!diary.online) return setVoiceProblem(friendlyError({ offline: true }, lang));
    if (!recorder.supported) return setVoiceProblem(kindWords("micUnsupported", lang));
    if (!(await ensureConsent())) return;
    try {
      await recorder.start((recording) => void onRecorded(recording));
    } catch (error) {
      setVoiceProblem(kindWords(error instanceof MicError && error.kind === "blocked" ? "micBlocked" : "micUnsupported", lang));
    }
  }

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
            <input id={inputId} ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_CHARS} placeholder={`${copy.pennyLabel} Try "${copy.pennyExamples[example]}"`} autoComplete="off" enterKeyHint="go" className="h-12 min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-muted-foreground" />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="app" onClick={() => void toggleSpeak()} loading={readingVoice} aria-pressed={recorder.state === "recording"} className={`h-12 font-semibold ${recorder.state === "recording" ? "border-primary bg-pp-brand-container text-pp-on-brand-container" : "bg-muted"}`}>
              {recorder.state === "recording" ? <Square aria-hidden size={16} strokeWidth={2} fill="currentColor" /> : <Mic aria-hidden strokeWidth={1.75} />}
              {recorder.state === "recording" ? copy.speakDone : copy.speakLabel}
            </Button>
            <Button type="button" variant="outline" size="app" onClick={() => void paste()} className="h-12 bg-muted font-semibold">
              <ClipboardPaste aria-hidden strokeWidth={1.75} />
              {copy.pasteLabel}
            </Button>
            <Button type="submit" size="app" className="h-12 flex-1 sm:flex-none sm:px-6">
              {copy.logIt}
              <ArrowRight aria-hidden strokeWidth={2} />
            </Button>
          </div>
        </div>

        {(recorder.state === "recording" || readingVoice) && (
          <p role="status" aria-live="polite" className="text-body-sm font-semibold text-pp-brand">
            {readingVoice ? copy.readingVoice : copy.listening(formatElapsed(recorder.seconds))}
          </p>
        )}

        {voiceProblem && (
          <div role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
            <p className="text-label-md">{voiceProblem.title}</p>
            <p>{voiceProblem.body}</p>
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
      {consentDialog}
    </Card>
  );
}
