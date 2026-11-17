"use client";

import { ArrowLeft, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { surveyCopy, surveyQuestions } from "@/lib/messages/survey-copy";
import { cn } from "@/lib/utils";
import {
  answeredCount,
  clearDraft,
  finishSurveyCard,
  firstExpenseHref,
  isAnswered,
  isEmail,
  loadDraft,
  loadGuest,
  movesOnByItself,
  reaction,
  resumeAt,
  saveDraft,
  snoozeSurveyCard,
  toSend,
  toggle,
  TOTAL,
  type Answers,
  type Contact,
  type Feature,
  type Mode,
  type SurveyBackend,
} from "./flow";
import { QuestionView, type MicView } from "./question-view";
import { faceForScore, PennyFace } from "./survey-art";
import { ContactStep, Intro, Thanks } from "./survey-screens";
import { useSpeech } from "./use-speech";

/** A tap that moves on by itself waits this long, so the person sees their pick land (and Penny's reply) first. */
const MOVE_ON_MS = 450;
const INTRO = -1;
const CONTACT_FORM = "survey-contact";

/** Wide screens skip the opening screen (the steps on the left already say what this is). */
const isWide = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

/**
 * "Help shape PennyPlan": seven questions, each one skippable. Answers are saved as the person goes (and kept on the phone until
 * we know they arrived), so leaving halfway still counts and a lost signal loses nothing.
 *
 * Two ways in, one set of screens. Signed in (`member`): the answers belong to their account, and it never changes the account.
 * Not signed in (`guest`): there is one more step for a name and email (both optional), and the end invites them to log their
 * first expense, which is where sign-up happens.
 */
export function SurveyFlow({ mode, backend, founderNumber, exitTo }: { mode: Mode; backend: SurveyBackend; founderNumber: string | undefined; exitTo: string }) {
  const guest = mode === "guest";
  const CONTACT = guest ? TOTAL : -99; // the extra step, after the last question
  const THANKS = TOTAL + (guest ? 1 : 0);

  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState<number | null>(null);
  const [sendFailed, setSendFailed] = useState(false);
  const [contact, setContact] = useState<Contact>({});
  const [emailProblem, setEmailProblem] = useState(false);
  const latest = useRef<Answers>({});
  const contactRef = useRef<Contact>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const started = useRef(false);

  const keep = useCallback((next: Answers) => {
    latest.current = next;
    setAnswers(next);
  }, []);

  // Decide where to start once the saved answers are known (or known to be out of reach: no signal still lets the person answer).
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      let saved: Awaited<ReturnType<SurveyBackend["load"]>> = null;
      try {
        saved = await backend.load();
      } catch {
        saved = null; // no signal, or no answer: carry on with what is on this phone
      }
      const memory = guest ? loadGuest(localStorage) : {};
      if (guest) {
        contactRef.current = { name: memory.name, email: memory.email };
        setContact(contactRef.current);
      }
      if (saved?.done) {
        keep(saved.answers);
        setStep(THANKS);
        return;
      }
      const merged: Answers = { ...(saved?.answers ?? {}), ...loadDraft(localStorage, mode) };
      keep(merged);
      setStep(answeredCount(merged) > 0 ? resumeAt(merged) : isWide() ? 0 : INTRO);
    })();
  }, [backend, guest, mode, keep, THANKS]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  /**
   * Sends everything answered so far (safe to repeat: the API adds it to what it has). One after another, never together, so a
   * visitor's first two saves cannot start two rows. The draft stays on the phone until the API has the final one.
   */
  const send = useCallback(
    (done: boolean, withContact?: Contact) => {
      saveDraft(localStorage, latest.current, mode);
      const payload = { answers: toSend(latest.current), done, contact: withContact };
      const run = queue.current.catch(() => undefined).then(() => backend.save(payload));
      queue.current = run;
      run.then(
        () => {
          setSendFailed(false);
          if (done) {
            clearDraft(localStorage, mode);
            if (!guest) finishSurveyCard(localStorage);
          }
        },
        () => {
          if (done) setSendFailed(true);
        },
      );
    },
    [backend, guest, mode],
  );

  const go = useCallback((to: number) => {
    if (timer.current) clearTimeout(timer.current);
    setStep(to);
    window.scrollTo({ top: 0 });
  }, []);

  const forward = useCallback(() => {
    if (step === null) return;
    if (step === CONTACT) {
      // Skipping the last step: the answers still count.
      send(true);
      go(THANKS);
    } else if (step >= TOTAL - 1) {
      if (guest) {
        send(false);
        go(CONTACT);
      } else {
        send(true);
        go(THANKS);
      }
    } else {
      send(false);
      go(step + 1);
    }
  }, [step, send, go, guest, CONTACT, THANKS]);

  const submitContact = useCallback(
    (c: Contact) => {
      if (c.email && !isEmail(c.email)) {
        setEmailProblem(true);
        return;
      }
      setEmailProblem(false);
      contactRef.current = c;
      setContact(c);
      send(true, c);
      go(THANKS);
    },
    [send, go, THANKS],
  );

  const change = useCallback((patch: Answers) => keep({ ...latest.current, ...patch }), [keep]);

  // "Tap to talk" on the wish question: what is said lands in the box, after whatever was already typed.
  const speech = useSpeech();
  const { toggle: toggleSpeech, stop: stopSpeech } = speech;
  const mic = useMemo<MicView>(
    () => ({ supported: speech.supported, listening: speech.listening, problem: speech.problem, onToggle: () => toggleSpeech(latest.current.wish ?? "", (text) => change({ wish: text })) }),
    [speech.supported, speech.listening, speech.problem, toggleSpeech, change],
  );
  // Moving to another question (or finishing) lets go of the microphone.
  useEffect(() => stopSpeech, [step, stopSpeech]);

  const pick = useCallback(
    (id: string) => {
      if (step === null || step < 0 || step >= TOTAL) return;
      const q = surveyQuestions[step];
      if (q.kind !== "single") return;
      const next = { ...latest.current, [q.id]: id } as Answers;
      keep(next);
      if (timer.current) clearTimeout(timer.current);
      if (movesOnByItself(q, next)) timer.current = setTimeout(forward, MOVE_ON_MS);
    },
    [step, keep, forward],
  );

  // Wide screens: number keys pick, Enter goes on. Never while typing.
  useEffect(() => {
    if (step === null || step < 0 || step >= TOTAL) return;
    const q = surveyQuestions[step];
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter") {
        // Not on a button: Enter there already presses it.
        if (el && el.tagName === "BUTTON") return;
        if ((q.kind === "single" || q.kind === "multi") && !isAnswered(q, latest.current)) return;
        e.preventDefault();
        forward();
        return;
      }
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1) return;
      if (q.kind === "single") {
        const choice = [...q.choices, ...(q.none ? [q.none] : [])][n - 1];
        if (choice) pick(choice.id);
      } else if (q.kind === "scale") {
        if (n <= 5) change({ ease: n });
      } else if (q.kind === "multi") {
        const choice = q.choices[n - 1];
        if (choice) change({ features: toggle(latest.current.features, choice.id as Feature) });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, forward, pick, change]);

  if (step === null) return null;

  if (step === INTRO) {
    return (
      <Intro
        onStart={() => go(0)}
        onLater={() => {
          if (!guest) snoozeSurveyCard(localStorage);
          router.push(exitTo);
        }}
        onClose={() => router.push(exitTo)}
      />
    );
  }

  if (step === THANKS) {
    return (
      <Thanks
        sendFailed={sendFailed}
        onRetry={() => send(true, contactRef.current)}
        founderNumber={founderNumber}
        firstExpenseHref={guest ? firstExpenseHref(contact.email) : undefined}
        homeHref={exitTo}
      />
    );
  }

  const onContact = step === CONTACT;
  const q = onContact ? null : surveyQuestions[step];
  const answered = q ? isAnswered(q, answers) : true;
  const final = guest ? onContact : step === TOTAL - 1;
  const said = q ? reaction(q, answers) : null;
  // A phone moves on by itself after a single pick, so it shows no Next there (except under "sometimes misunderstands me", which has a follow-up).
  const movesAlone = !!q && q.kind === "single" && movesOnByItself(q, answers);
  const canGoOn = !q || q.kind === "multi" || q.kind === "single" ? answered : true;
  const label = onContact ? surveyCopy.contactLabel : surveyCopy.questionOf(step + 1, TOTAL);
  const exitAndSave = () => {
    send(false);
    router.push(exitTo);
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[320px_1fr]">
      {/* The steps, on a wide screen */}
      <aside className="hidden flex-col justify-between border-r border-white/10 p-8 lg:flex">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <span className="font-display text-title-lg">
              Penny<span className="text-pp-brand-on-dark">Plan</span>
            </span>
            <button type="button" onClick={exitAndSave} className="text-body-sm text-white/60 hover:text-pp-on-hero">
              {surveyCopy.saveAndExit}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <PennyFace face="smile" className="size-12 shrink-0" />
            <div>
              <p className="text-title-md leading-tight">{surveyCopy.sideTitle}</p>
              <p className="text-body-sm text-white/60">{surveyCopy.sideSub}</p>
            </div>
          </div>
          <ol className="space-y-1">
            {[...surveyQuestions.map((s) => ({ id: s.id, name: s.step, done: isAnswered(s, answers) })), ...(guest ? [{ id: "contact", name: surveyCopy.contactStep, done: !!(contact.name || contact.email) }] : [])].map((s, i) => {
              const here = i === step;
              return (
                <li key={s.id}>
                  <button type="button" onClick={() => go(i)} aria-current={here ? "step" : undefined} className={cn("flex min-h-11 w-full items-center gap-3 rounded-pp-md px-3 text-left text-body-md", here ? "bg-white/10 text-pp-on-hero" : "text-white/70 hover:bg-white/5")}>
                    <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border text-label-md", here ? "border-transparent bg-pp-brand-on-dark text-pp-hero" : "border-white/20")}>
                      {s.done && !here ? <Check size={14} strokeWidth={3} /> : i + 1}
                    </span>
                    {s.name}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="text-body-sm text-white/50">{surveyCopy.introPrivacy}</p>
      </aside>

      <main className="mx-auto flex min-h-dvh w-full max-w-[820px] flex-col px-5 pb-6 pt-4 lg:px-10 lg:pt-10">
        {/* Phone: back, one segment per step, skip */}
        <header className="flex items-center gap-3 lg:hidden">
          <Button size="app" variant="ghost" aria-label={surveyCopy.back} onClick={() => go(step === 0 ? INTRO : step - 1)} className="size-12 rounded-pp-md bg-white/5 p-0 text-pp-on-hero hover:bg-white/10">
            <ArrowLeft aria-hidden size={22} />
          </Button>
          <div role="progressbar" aria-valuemin={1} aria-valuemax={THANKS} aria-valuenow={step + 1} aria-label={label} className="flex flex-1 gap-1.5">
            {Array.from({ length: THANKS }, (_, i) => (
              <span key={i} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-pp-brand-on-dark" : "bg-white/15")} />
            ))}
          </div>
          <button type="button" onClick={forward} className={cn("min-h-12 px-1 text-title-sm", final && !guest ? "text-pp-brand-on-dark" : "text-white/60")}>
            {final && !guest ? surveyCopy.lastOne : surveyCopy.skip}
          </button>
        </header>
        {/* Wide: one bar */}
        <div className="hidden lg:block">
          <div role="progressbar" aria-valuemin={1} aria-valuemax={THANKS} aria-valuenow={step + 1} aria-label={label} className="h-1.5 rounded-full bg-white/10">
            <div className="h-full rounded-full bg-pp-brand-on-dark transition-all" style={{ width: `${((step + 1) / THANKS) * 100}%` }} />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-6 pt-6 lg:pt-8">
          <div className="space-y-2">
            <p className="text-label-md uppercase tracking-wide text-pp-brand-on-dark">{label}</p>
            <h1 className="font-display text-headline-lg lg:text-display-sm">{q ? q.title : surveyCopy.contactTitle}</h1>
            {q ? "help" in q && q.help && <p className="text-body-lg text-white/60">{q.kind === "text" && !speech.supported ? q.helpNoMic : q.help}</p> : <p className="text-body-lg text-white/60">{surveyCopy.contactHelp}</p>}
          </div>
          {q ? <QuestionView q={q} answers={answers} onChange={change} onPick={pick} mic={mic} /> : <ContactStep formId={CONTACT_FORM} initial={contact} onSubmit={submitContact} problem={emailProblem} />}
        </div>

        {/* Penny's reply, and the way on */}
        <footer className="mt-6 space-y-4">
          <div className="flex min-h-12 items-center gap-3" aria-live="polite">
            {q && q.kind !== "scale" && said && (
              <>
                <PennyFace face="smile" className="size-12 shrink-0" />
                <p className="rounded-pp-lg border border-white/10 bg-white/5 px-4 py-2 text-body-md">{said}</p>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 lg:justify-end">
            <Button size="app" variant="ghost" onClick={forward} className="hidden text-white/70 hover:bg-white/5 lg:inline-flex">
              {final && !guest ? surveyCopy.lastOne : surveyCopy.skip}
            </Button>
            {onContact ? (
              <Button size="app" block type="submit" form={CONTACT_FORM} className="lg:w-auto lg:min-w-[140px]">
                {surveyCopy.guestFinish}
              </Button>
            ) : (
              <Button size="app" block disabled={!canGoOn} onClick={forward} className={cn("lg:w-auto lg:min-w-[140px]", movesAlone && "max-lg:hidden")}>
                {q && q.kind === "multi" ? surveyCopy.continue(answers.features?.length ?? 0) : final ? surveyCopy.finish : surveyCopy.next}
                <span aria-hidden className="ml-2 hidden rounded-pp-sm bg-black/10 px-1.5 text-label-md lg:inline">↵</span>
              </Button>
            )}
          </div>
          {final && !guest && <p className="text-center text-body-sm text-white/50">{surveyCopy.closingNote}</p>}
        </footer>
      </main>
    </div>
  );
}
