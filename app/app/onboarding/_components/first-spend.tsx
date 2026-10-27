"use client";

import { Mic, ShieldCheck, Smartphone, Sparkle, Square } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { friendlyError } from "@/lib/messages/messages";
import { useCopy } from "@/app/app/_lib/use-t";
import { useWhatsAppLink } from "@/lib/queries/whatsapp";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { createEntry } from "@/lib/offline-sync/outbox";
import { cn } from "@/lib/utils";
import { useAccountList } from "@/lib/queries/accounts";
import { readText } from "@/lib/queries/capture";
import { useCategories } from "@/lib/queries/categories";
import { useApp } from "../../_components/app-provider";
import { useAnnounceSaved } from "../../_components/entries/use-announce-saved";
import { draftFromCapture, offlineDraft, type Draft } from "../../_lib/draft";
import { useSpeakCapture } from "../../_lib/use-speak-capture";
import { formatElapsed } from "../../_lib/voice";
import { LandingEntry } from "./home-preview";
import { Problem } from "./parts";

const MAX_CHARS = 500; // the API's limit for one message

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

/**
 * The last step: log one real spend, straight away. Type it or say it; a card shows how we read it, and "Log it" saves
 * it on the phone (so this works with no signal too). The goal is a first entry within a minute of signing up.
 */
/** `onPreview` is told what is about to be logged, so a wide screen can show it landing on a picture of Home. */
export function FirstSpend({ preferredAccount, className, onPreview }: { preferredAccount: string | null; className?: string; onPreview?: (entry: LandingEntry | null) => void }) {
  const copy = useCopy(onboardingArea);
  const whatsapp = useWhatsAppLink();
  const router = useRouter();
  const { lang, diary } = useApp();
  const announceSaved = useAnnounceSaved();
  const { nameOf } = useCategories();
  const accounts = useAccountList();

  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const speak = useSpeakCapture((capture) => setText((capture.transcript ?? "").slice(0, MAX_CHARS)));

  // Read what they typed a moment after they stop, so the card appears as they go. Offline there is no preview;
  // "Log it" still works from the amount alone.
  useEffect(() => {
    setDraft(null);
    const typed = text.trim();
    if (typed.length < 3 || !diary.online) return;
    let current = true;
    const timer = setTimeout(async () => {
      setReading(true);
      try {
        const next = draftFromCapture(await readText(typed));
        if (current) setDraft(next);
      } catch {
        // no preview this time; saving reads it again, or falls back to the number typed
      } finally {
        if (current) setReading(false);
      }
    }, 600);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text, diary.online]);

  const defaultAccountId = useMemo(() => accounts.find((a) => preferredAccount && a.name.toLowerCase() === preferredAccount.toLowerCase())?.id ?? null, [accounts, preferredAccount]);
  const accountName = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? null;

  async function log(e?: FormEvent) {
    e?.preventDefault();
    if (saving) return;
    const typed = text.trim();
    if (!typed) return setProblem(copy.needsAmount);
    setProblem(null);
    setSaving(true);
    try {
      let card = draft;
      if (!card) {
        try {
          card = draftFromCapture(await readText(typed));
        } catch {
          card = offlineDraft(typed); // no signal: keep the words and the number found
        }
      }
      const amount = card ? parseNairaInput(card.amountText.replace(/\.$/, "")) : null;
      if (!card || !amount?.ok) return setProblem(copy.needsAmount);
      const entry = await createEntry(diary.db, {
        type: card.type,
        amountKobo: amount.kobo,
        occurredAt: card.occurredAt,
        categoryId: card.categoryId,
        accountId: card.accountId ?? defaultAccountId,
        note: card.note,
        counterparty: card.counterparty,
        confidence: card.confidence,
      });
      void announceSaved(entry.id, { captureId: card.captureId });
      router.replace("/app");
    } catch (error) {
      // What they typed stays in the box.
      const message = friendlyError(error, lang);
      setProblem(`${message.title}. ${message.body}`);
    } finally {
      setSaving(false);
    }
  }

  const amount = draft ? parseNairaInput(draft.amountText.replace(/\.$/, "")) : null;
  const category = draft ? (draft.categoryName ?? nameOf(draft.categoryId)) : null;
  const account = draft ? accountName(draft.accountId ?? defaultAccountId) : null;
  const kobo = amount?.ok ? amount.kobo : null;
  const categoryId = draft?.categoryId ?? null;

  useEffect(() => {
    onPreview?.(kobo !== null ? { kobo, category, categoryId, account } : null);
  }, [onPreview, kobo, category, categoryId, account]);

  return (
    <form
      onSubmit={(e) => void log(e)}
      aria-label={copy.firstLabel}
      // A sheet coming up from the bottom edge (the design's signature for this step): it settles in once, then stays put.
      className={cn("pp-motion relative flex min-h-[68dvh] flex-col gap-4 rounded-tl-sheet-lg bg-pp-hero px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 text-pp-on-hero shadow-pp-3 duration-500 ease-pp animate-in fade-in slide-in-from-bottom-24 lg:min-h-0 lg:animate-none lg:rounded-pp-xl lg:px-5 lg:pb-5 lg:pt-5 lg:shadow-none", className)}
    >
      {/* one bold curve, top left only: it reads as a sheet pulled up over the page */}
      <span aria-hidden className="mx-auto mb-1 block h-1.5 w-10 rounded-full bg-white/30 lg:hidden" />
      <div className="space-y-2">
        <Label htmlFor="first-spend" className="text-label-md text-white/70">
          {copy.firstLabel}
        </Label>
        <div className="flex items-center gap-2 rounded-pp-lg border-2 border-pp-brand-on-dark bg-pp-stage p-1 pl-3 focus-within:ring-2 focus-within:ring-pp-brand-on-dark focus-within:ring-offset-2 focus-within:ring-offset-pp-hero">
          <Sparkle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-pp-brand-on-dark" fill="currentColor" fillOpacity={0.2} />
          <input id="first-spend" value={text} onChange={(e) => setText(e.target.value.replace(/\s*[\r\n]+\s*/g, " ").slice(0, MAX_CHARS))} placeholder={copy.firstPlaceholder} autoComplete="off" enterKeyHint="go" className="h-12 min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-white/50" />
          <button type="button" onClick={() => void speak.toggle()} aria-label={copy.speak} aria-pressed={speak.state === "recording"} disabled={speak.reading} className="grid size-12 shrink-0 place-items-center rounded-full bg-pp-hero text-pp-brand-on-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark disabled:opacity-60 lg:hidden">
            {speak.state === "recording" ? <Square aria-hidden size={18} fill="currentColor" /> : <Mic aria-hidden size={20} strokeWidth={1.75} />}
          </button>
          <button type="button" onClick={() => void speak.toggle()} aria-pressed={speak.state === "recording"} disabled={speak.reading} className="hidden h-12 shrink-0 items-center gap-2 rounded-pp-md bg-pp-hero px-4 text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark disabled:opacity-60 lg:inline-flex">
            {speak.state === "recording" ? <Square aria-hidden size={16} fill="currentColor" /> : <Mic aria-hidden size={18} strokeWidth={1.75} />}
            {copy.speak}
          </button>
          <Button type="submit" size="app" loading={saving} className="hidden shrink-0 lg:inline-flex">
            {saving ? copy.logging : copy.logIt}
          </Button>
        </div>
        {/* wide screens: how the words were read, as small chips right under the box (the space is held so nothing jumps) */}
        <div aria-live="polite" className="hidden min-h-[34px] flex-wrap gap-2 text-label-md lg:flex">
          {draft && amount?.ok && (
            <>
              <span className="rounded-full bg-white px-3 py-1.5 font-bold tabular-nums text-pp-hero">{formatNaira(amount.kobo)}</span>
              {category && <span className="rounded-full bg-pp-stage px-3 py-1.5">{category}</span>}
              {account && <span className="rounded-full bg-pp-stage px-3 py-1.5">{account}</span>}
              <span className="rounded-full bg-pp-stage px-3 py-1.5">{isToday(draft.occurredAt) ? copy.today : new Date(draft.occurredAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</span>
            </>
          )}
        </div>
        {(speak.state === "recording" || speak.reading) && (
          <p role="status" aria-live="polite" className="text-body-sm font-semibold text-pp-brand-on-dark">
            {speak.state === "recording" ? formatElapsed(speak.seconds) : "…"}
          </p>
        )}
        {speak.problem && (
          <p role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm text-pp-ink">
            {speak.problem.title}. {speak.problem.body}
          </p>
        )}
      </div>

      <div aria-live="polite" className="min-h-[76px] lg:hidden">
        {draft && amount?.ok && (
          <div className="flex items-center gap-3 rounded-pp-lg border border-white/10 p-3 lg:hidden">
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-pp-md bg-pp-stage text-white/70">
              <Smartphone size={22} strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="truncate text-label-lg tabular-nums">
                {formatNaira(amount.kobo)}
                {category ? ` · ${category}` : ""}
              </p>
              <div className="flex flex-wrap gap-1.5 text-label-sm text-white/70">
                {account && <span className="rounded-pp-sm bg-pp-stage px-2 py-1">{account}</span>}
                <span className="rounded-pp-sm bg-pp-stage px-2 py-1">{isToday(draft.occurredAt) ? copy.today : new Date(draft.occurredAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</span>
              </div>
            </div>
          </div>
        )}
        {reading && !draft && <p className="text-body-sm text-white/60">…</p>}
      </div>

      {problem && <Problem text={problem} />}

      <div className="space-y-2">
        <p className="text-overline uppercase text-white/60">{copy.tryOne}</p>
        <div className="flex flex-wrap gap-2">
          {copy.examples.map((example) => (
            <button key={example} type="button" onClick={() => setText(example)} className="h-12 rounded-full bg-pp-stage px-4 text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark">
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* pinned to the foot of the sheet however tall it is */}
      <div className="mt-auto space-y-3 pt-4 lg:hidden">
        <div className="grid gap-1">
          <Button size="app" block type="submit" loading={saving}>
            {saving ? copy.logging : copy.logIt}
          </Button>
          <Button size="app" block type="button" variant="ghost" disabled={saving} onClick={() => router.replace("/app")}>
            {copy.later}
          </Button>
        </div>
        <p className="flex items-center justify-center gap-2 text-center text-body-sm text-white/60">
          <ShieldCheck aria-hidden size={16} strokeWidth={1.75} className="shrink-0" />
          {copy.trust}
        </p>
        {whatsapp.data?.available && !whatsapp.data.linked && <p className="text-center text-body-sm text-white/60">{copy.whatsappNext}</p>}
      </div>
      {speak.dialog}
    </form>
  );
}
