"use client";

import { Check, Clock, Eye, Mic, MessageCircle, ReceiptText, ScanEye, Smartphone, type LucideIcon } from "lucide-react";
import { surveyCopy, WHATSAPP_ISSUE_CHOICES, type Choice, type MultiQuestion, type Question, type ScaleQuestion, type SingleQuestion, type TextQuestion } from "@/lib/messages/survey-copy";
import { cn } from "@/lib/utils";
import { toggle, withSpark, type Answers, type Feature, type Issue } from "./flow";
import { faceForScore, PennyFace, type Face } from "./survey-art";
import type { SpeechProblem } from "./use-speech";

/** The microphone on the "one wish" question: what the browser can do, and what is happening now. Absent or unsupported: no button. */
export interface MicView {
  supported: boolean;
  listening: boolean;
  problem: SpeechProblem | null;
  onToggle: () => void;
}

const MIC_PROBLEM: Record<SpeechProblem, string> = { blocked: surveyCopy.micBlocked, nothing: surveyCopy.micNothing, offline: surveyCopy.micOffline, other: surveyCopy.micOther };

const TILE_ICONS: Record<string, LucideIcon> = { whatsapp_text: MessageCircle, voice_note: Mic, receipt_alert: ReceiptText, in_app: Smartphone };
const SEE_ICONS: Record<string, LucideIcon> = { a_lot: Eye, a_little: ScanEye, not_yet: Clock };
const DISAPPOINTED_FACES: Record<string, Face> = { very: "sad", somewhat: "frown", not: "flat" };
const SCORE_FACES: Face[] = ["sad", "frown", "flat", "smile", "grin"];

const card = "rounded-pp-lg border-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark";
const idle = "border-white/10 bg-white/5 hover:bg-white/10";
const chosen = "border-pp-brand-on-dark bg-white/[0.07]";
const orangeBox = "bg-pp-brand-on-dark text-pp-hero";

function Tick() {
  return (
    <span aria-hidden className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", orangeBox)}>
      <Check size={16} strokeWidth={3} />
    </span>
  );
}

/** A number key that picks this one, shown on wide screens only (a phone has no use for it). */
const KeyHint = ({ n }: { n: number }) => (
  <span aria-hidden className="ml-auto hidden size-6 items-center justify-center rounded-pp-sm border border-white/15 text-label-md text-white/60 lg:flex">
    {n}
  </span>
);

function Tiles({ q, answers, onPick }: { q: SingleQuestion; answers: Answers; onPick: (id: string) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {q.choices.map((c, i) => {
          const Icon = TILE_ICONS[c.id] ?? MessageCircle;
          const on = answers[q.id] === c.id;
          return (
            <button key={c.id} type="button" aria-pressed={on} onClick={() => onPick(c.id)} className={cn(card, "relative flex min-h-[132px] flex-col justify-end gap-1 p-4", on ? chosen : idle)}>
              <span className={cn("absolute left-4 top-4 flex size-12 items-center justify-center rounded-pp-md", on ? orangeBox : "bg-white/10 text-pp-brand-on-dark")}>
                <Icon aria-hidden size={24} strokeWidth={1.75} />
              </span>
              {on && <span className="absolute right-3 top-3"><Tick /></span>}
              <span className="text-title-md">{c.label}</span>
              {c.hint && <span className={cn("text-body-sm", on ? "text-pp-brand-on-dark" : "text-white/60")}>{c.hint}</span>}
              {!on && <span className="absolute right-3 top-3 hidden size-6 items-center justify-center rounded-pp-sm border border-white/15 text-label-md text-white/60 lg:flex" aria-hidden>{i + 1}</span>}
            </button>
          );
        })}
      </div>
      {q.none && (
        <button type="button" aria-pressed={answers[q.id] === q.none.id} onClick={() => onPick(q.none!.id)} className={cn("min-h-12 w-full rounded-pp-lg border border-dashed px-4 py-3 text-title-sm text-white/70 hover:bg-white/5", answers[q.id] === q.none.id ? "border-pp-brand-on-dark text-pp-on-hero" : "border-white/15")}>
          {q.none.label}
        </button>
      )}
    </div>
  );
}

function Rows({ q, answers, onPick }: { q: SingleQuestion; answers: Answers; onPick: (id: string) => void }) {
  return (
    <div role="radiogroup" aria-label={q.title} className="space-y-3">
      {q.choices.map((c, i) => {
        const on = answers[q.id] === c.id;
        const Icon = q.id === "seeMoney" ? SEE_ICONS[c.id] : undefined;
        return (
          <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => onPick(c.id)} className={cn(card, "flex min-h-16 w-full items-center gap-4 px-4 py-3", on ? chosen : idle)}>
            {Icon ? (
              <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-pp-md", on ? orangeBox : "bg-white/10 text-pp-brand-on-dark")}>
                <Icon aria-hidden size={24} strokeWidth={1.75} />
              </span>
            ) : q.id === "disappointed" ? (
              <PennyFace face={DISAPPOINTED_FACES[c.id] ?? "flat"} className={cn("size-12 shrink-0", !on && "opacity-60 saturate-50")} />
            ) : (
              <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border-2", on ? "border-pp-brand-on-dark" : "border-white/40")}>
                {on && <span className="size-3 rounded-full bg-pp-brand-on-dark" />}
              </span>
            )}
            <span className="min-w-0">
              <span className="block text-title-md">{c.label}</span>
              {c.hint && <span className="block text-body-sm text-white/60">{c.hint}</span>}
            </span>
            {on && Icon ? <span className="ml-auto"><Tick /></span> : on && q.id === "disappointed" ? <span className="ml-auto"><Tick /></span> : <KeyHint n={i + 1} />}
          </button>
        );
      })}
    </div>
  );
}

/** Chips you can tick any number of. */
function Chips({ choices, picked, onToggle, size = "md" }: { choices: Choice[]; picked: readonly string[]; onToggle: (id: string) => void; size?: "sm" | "md" }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {choices.map((c, i) => {
        const on = picked.includes(c.id);
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(c.id)}
            className={cn("inline-flex items-center gap-2 rounded-full border-2 px-4 text-title-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark", size === "md" ? "min-h-12" : "min-h-11", on ? `border-pp-brand-on-dark ${orangeBox}` : "border-white/10 bg-white/5 text-pp-on-hero hover:bg-white/10")}
          >
            {on && <Check aria-hidden size={16} strokeWidth={3} />}
            {c.label}
            {!on && size === "md" && <span aria-hidden className="hidden text-label-md text-white/40 lg:inline">{i + 1 <= 9 ? i + 1 : 0}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Scale({ q, answers, onChange }: { q: ScaleQuestion; answers: Answers; onChange: (patch: Answers) => void }) {
  const face = q.faces.find((f) => f.value === answers.ease);
  return (
    <div className="flex min-h-[48vh] flex-col items-center justify-between gap-8 lg:min-h-[380px]">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <PennyFace face={faceForScore(answers.ease)} className="size-44 lg:size-40" />
        <div aria-live="polite" className="space-y-1">
          <p className="font-display text-headline-md">{face?.label ?? surveyCopy.scaleHint}</p>
          {face && <p className="text-body-lg text-white/60">{face.react}</p>}
        </div>
      </div>
      <div className="w-full max-w-[560px] space-y-2">
        <div role="radiogroup" aria-label={q.title} className="grid grid-cols-5 gap-2">
          {q.faces.map((f) => {
            const on = answers.ease === f.value;
            return (
              <button key={f.value} type="button" role="radio" aria-checked={on} aria-label={`${f.value}, ${f.label}`} onClick={() => onChange({ ease: f.value })} className={cn("flex aspect-square min-h-14 items-center justify-center rounded-pp-lg border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark", on ? `border-pp-brand-on-dark ${orangeBox}` : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10")}>
                <PennyFace face={SCORE_FACES[f.value - 1]} className={cn("size-9", !on && "opacity-70 saturate-0")} />
              </button>
            );
          })}
        </div>
        <div className="flex justify-between text-body-sm text-white/60">
          <span>{q.low}</span>
          <span>{q.high}</span>
        </div>
      </div>
    </div>
  );
}

function Multi({ q, answers, onChange }: { q: MultiQuestion; answers: Answers; onChange: (patch: Answers) => void }) {
  return <Chips choices={q.choices} picked={answers.features ?? []} onToggle={(id) => onChange({ features: toggle(answers.features, id as Feature) })} />;
}

/** "Tap to talk": a big round button. While it listens it glows (still, when the phone asks for less motion) and says so in words too. */
function TalkButton({ mic }: { mic: MicView }) {
  return (
    <div className="flex flex-col items-center gap-2 pt-2 text-center">
      <button
        type="button"
        onClick={mic.onToggle}
        aria-pressed={mic.listening}
        aria-label={mic.listening ? surveyCopy.micListening : surveyCopy.micIdle}
        className={cn("flex size-[72px] items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark", mic.listening ? `border-pp-brand-on-dark ${orangeBox} motion-safe:animate-pulse` : "border-white/10 bg-white/10 text-pp-brand-on-dark hover:bg-white/15")}
      >
        <Mic aria-hidden size={30} strokeWidth={1.75} />
      </button>
      <p aria-live="polite" className={cn("text-body-md", mic.problem ? "text-pp-warning" : "text-white/60")}>
        {mic.problem ? MIC_PROBLEM[mic.problem] : mic.listening ? surveyCopy.micListening : surveyCopy.micIdle}
      </p>
      <p className="max-w-[360px] text-body-sm text-white/40">{surveyCopy.micNote}</p>
    </div>
  );
}

function Wish({ q, answers, onChange, mic }: { q: TextQuestion; answers: Answers; onChange: (patch: Answers) => void; mic?: MicView }) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="survey-wish" className="text-title-sm">
          {q.label}
        </label>
        <textarea id="survey-wish" value={answers.wish ?? ""} maxLength={1000} rows={4} onChange={(e) => onChange({ wish: e.target.value })} placeholder={q.placeholder} className="w-full resize-none rounded-pp-lg border-2 border-white/10 bg-white/5 p-4 text-body-lg text-pp-on-hero placeholder:text-white/40 focus:border-pp-brand-on-dark focus:outline-none" />
      </div>
      <div className="space-y-2">
        <p className="text-body-md text-white/60">{surveyCopy.sparkLabel}</p>
        <div className="flex flex-wrap gap-2.5">
          {q.sparks.map((s) => (
            <button key={s} type="button" onClick={() => onChange({ wish: withSpark(answers.wish, s) })} className="min-h-11 rounded-full border border-white/10 bg-white/5 px-4 text-title-sm text-pp-brand-on-dark hover:bg-white/10">
              + {s}
            </button>
          ))}
        </div>
      </div>
      {mic?.supported && <TalkButton mic={mic} />}
    </div>
  );
}

/** What happened on WhatsApp: only shown while the answer is "sometimes misunderstands me". */
function WhatHappened({ answers, onChange }: { answers: Answers; onChange: (patch: Answers) => void }) {
  return (
    <section aria-labelledby="survey-what-happened" className="mt-5 space-y-4 rounded-pp-xl border border-white/10 bg-white/5 p-4">
      <h2 id="survey-what-happened" className="text-title-md">
        {surveyCopy.whatHappened}
      </h2>
      <Chips choices={WHATSAPP_ISSUE_CHOICES} picked={answers.whatsappIssues ?? []} onToggle={(id) => onChange({ whatsappIssues: toggle(answers.whatsappIssues, id as Issue) })} size="sm" />
      <div className="space-y-2">
        <label htmlFor="survey-wa-note" className="text-body-md text-white/60">
          {surveyCopy.tellMore}
        </label>
        <textarea id="survey-wa-note" value={answers.whatsappNote ?? ""} maxLength={500} rows={2} onChange={(e) => onChange({ whatsappNote: e.target.value })} placeholder={surveyCopy.tellMorePlaceholder} className="w-full resize-none rounded-pp-md border border-white/10 bg-black/20 p-3 text-body-md text-pp-on-hero placeholder:text-white/40 focus:border-pp-brand-on-dark focus:outline-none" />
      </div>
    </section>
  );
}

/** The answers for one question. It only draws and reports a change; the flow owns what happens next. */
export function QuestionView({ q, answers, onChange, onPick, mic }: { q: Question; answers: Answers; onChange: (patch: Answers) => void; onPick: (id: string) => void; mic?: MicView }) {
  switch (q.kind) {
    case "single":
      return (
        <>
          {q.id === "logHow" ? <Tiles q={q} answers={answers} onPick={onPick} /> : <Rows q={q} answers={answers} onPick={onPick} />}
          {q.id === "whatsapp" && answers.whatsapp === "misunderstands" && <WhatHappened answers={answers} onChange={onChange} />}
        </>
      );
    case "scale":
      return <Scale q={q} answers={answers} onChange={onChange} />;
    case "multi":
      return <Multi q={q} answers={answers} onChange={onChange} />;
    case "text":
      return <Wish q={q} answers={answers} onChange={onChange} mic={mic} />;
  }
}
