"use client";

import { Camera, ClipboardPaste, FileText, Image as ImageIcon, Mic, Sparkle, Square } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { SegmentedControl } from "@/components/segmented-control";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useReceiptCapture } from "../../../_lib/use-receipt-capture";
import { useSpeakCapture } from "../../../_lib/use-speak-capture";
import { formatElapsed } from "../../../_lib/voice";
import type { CaptureResponse } from "../../../_lib/draft";
import { useApp } from "../../app-provider";

const MAX_CHARS = 500; // the API's limit for one message

type Tab = "type" | "speak" | "paste" | "receipt";

interface Props {
  text: string;
  onText: (text: string) => void;
  /** read these words and fill the card below */
  onRead: (text: string) => void;
  /** a voice note the API has already read */
  onCapture: (capture: CaptureResponse) => void;
  reading: boolean;
}

/**
 * Three ways to start the same card: type it the way you say it, say it, or paste a message or bank alert. Whichever
 * is used, the words only fill the card below; nothing is saved until the person presses Log it.
 */
export function InputTabs({ text, onText, onRead, onCapture, reading }: Props) {
  const { copy } = useApp();
  const [tab, setTab] = useState<Tab>("type");
  const [pasteBlocked, setPasteBlocked] = useState(false);
  const speak = useSpeakCapture(onCapture);
  const receipt = useReceiptCapture(onCapture);
  const area = useRef<HTMLTextAreaElement>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onRead(text);
  };

  /** One tap pastes from the clipboard and reads it. If the phone will not allow it, say how to do it by hand. */
  async function paste() {
    setPasteBlocked(false);
    try {
      const pasted = (await navigator.clipboard.readText()).trim().slice(0, MAX_CHARS);
      if (pasted) {
        onText(pasted);
        onRead(pasted);
      }
    } catch {
      setPasteBlocked(true);
      area.current?.focus();
    }
  }

  return (
    <section aria-label={copy.addTitle} className="space-y-3">
      <SegmentedControl label={copy.addTitle} value={tab} onChange={(t: Tab) => setTab(t)} className="w-full [&>*]:flex-1" options={[["type", copy.tabType], ["speak", copy.speakLabel], ["paste", copy.pasteLabel], ["receipt", copy.tabReceipt]]} />

      {tab === "type" && (
        <form onSubmit={submit} className="space-y-3">
          <div className="flex items-center gap-2 rounded-pp-lg border border-pp-outline bg-pp-surface px-4 focus-within:ring-2 dark:border-pp-input-border focus-within:ring-pp-brand">
            <Sparkle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-pp-brand" fill="currentColor" fillOpacity={0.2} />
            <label htmlFor="add-text" className="sr-only">
              {copy.pennyLabel}
            </label>
            <input id="add-text" value={text} onChange={(e) => onText(e.target.value)} maxLength={MAX_CHARS} placeholder={copy.pennyExamples[0]} autoComplete="off" enterKeyHint="go" disabled={reading} className="h-14 min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-pp-ink-subtle" />
          </div>
          <Button size="app" type="submit" variant="tonal" block loading={reading} disabled={!text.trim()}>
            {reading ? copy.quickBusy : copy.quickButton}
          </Button>
        </form>
      )}

      {tab === "speak" && (
        <div className="flex flex-col items-center gap-3 py-2">
          <button type="button" onClick={() => void speak.toggle()} disabled={speak.reading} aria-pressed={speak.state === "recording"} className="pp-motion flex size-24 items-center justify-center rounded-full bg-pp-brand text-pp-on-brand shadow-pp-2 transition duration-150 active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand focus-visible:ring-offset-2">
            {speak.state === "recording" ? <Square aria-hidden size={32} strokeWidth={2} fill="currentColor" /> : <Mic aria-hidden size={40} strokeWidth={1.75} />}
            <span className="sr-only">{speak.state === "recording" ? copy.speakDone : copy.speakLabel}</span>
          </button>
          <p role="status" aria-live="polite" className="pp-num min-h-6 text-body-md font-semibold text-pp-brand">
            {speak.reading ? copy.readingVoice : speak.state === "recording" ? copy.listening(formatElapsed(speak.seconds)) : ""}
          </p>
          {speak.problem && (
            <div role="status" className="w-full rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
              <p className="text-label-md">{speak.problem.title}</p>
              <p>{speak.problem.body}</p>
            </div>
          )}
          {speak.dialog}
        </div>
      )}

      {tab === "paste" && (
        <form onSubmit={submit} className="space-y-3">
          <label htmlFor="add-paste" className="sr-only">
            {copy.pasteLabel}
          </label>
          <textarea id="add-paste" ref={area} value={text} onChange={(e) => onText(e.target.value)} maxLength={MAX_CHARS} rows={3} placeholder={copy.pastePlaceholder} disabled={reading} className="min-h-24 w-full resize-none rounded-pp-lg border border-pp-outline bg-pp-surface p-4 dark:border-pp-input-border text-body-lg outline-none placeholder:text-pp-ink-subtle focus-visible:ring-2 focus-visible:ring-pp-brand" />
          {pasteBlocked && (
            <p role="status" className="text-body-sm text-pp-warning">
              {copy.pasteBlocked}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button size="app" type="button" variant="secondary" onClick={() => void paste()} disabled={reading} className="gap-2">
              <ClipboardPaste aria-hidden strokeWidth={1.75} />
              {copy.pasteLabel}
            </Button>
            <Button size="app" type="submit" variant="tonal" loading={reading} disabled={!text.trim()}>
              {reading ? copy.quickBusy : copy.quickButton}
            </Button>
          </div>
        </form>
      )}

      {tab === "receipt" && (
        <div className="space-y-3">
          <p className="text-center text-body-sm text-pp-ink-muted">{copy.receiptHint}</p>
          {receipt.preview && (
            // eslint-disable-next-line @next/next/no-img-element -- a local, temporary picture of the person's own receipt
            <img src={receipt.preview} alt={copy.receiptAlt} className="mx-auto max-h-40 rounded-pp-md border border-pp-outline object-contain" />
          )}
          {receipt.fileName && (
            <p className="mx-auto flex max-w-full items-center justify-center gap-2 rounded-pp-md border border-pp-outline px-3 py-2 text-body-sm text-pp-ink-muted">
              <FileText aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
              <span className="truncate">{receipt.fileName}</span>
            </p>
          )}
          <p role="status" aria-live="polite" className="min-h-6 text-center text-body-md font-semibold text-pp-brand">
            {receipt.reading ? copy.receiptReading : ""}
          </p>
          {receipt.problem && (
            <div role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
              <p className="text-label-md">{receipt.problem.title}</p>
              <p>{receipt.problem.body}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <label className={cn(buttonVariants({ size: "app" }), "h-auto min-h-[52px] min-w-0 cursor-pointer gap-2 whitespace-normal px-3 py-2 text-center leading-tight", receipt.reading && "pointer-events-none opacity-60")}>
              <Camera aria-hidden strokeWidth={1.75} />
              {copy.receiptTake}
              <input type="file" accept="image/*" capture="environment" disabled={receipt.reading} className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void receipt.pick(file); }} />
            </label>
            <label className={cn(buttonVariants({ size: "app", variant: "secondary" }), "h-auto min-h-[52px] min-w-0 cursor-pointer gap-2 whitespace-normal px-3 py-2 text-center leading-tight", receipt.reading && "pointer-events-none opacity-60")}>
              <ImageIcon aria-hidden strokeWidth={1.75} />
              {copy.receiptChoose}
              <input type="file" accept="image/*,application/pdf" disabled={receipt.reading} className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void receipt.pick(file); }} />
            </label>
          </div>
          {receipt.dialog}
        </div>
      )}
    </section>
  );
}
