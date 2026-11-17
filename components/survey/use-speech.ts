"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * "Tap to talk": the browser's own speech-to-text, so what is said turns into words in the box. PennyPlan only ever receives the
 * words the person then sends, never a recording, and it costs nothing to run. A browser without it simply gets no microphone
 * button (typing always works). The words land in the box, where they can be changed before anything is sent.
 */

interface Alternative {
  transcript: string;
}
interface RecognitionResult {
  0: Alternative;
  length: number;
}
interface RecognitionEvent {
  results: { length: number; [index: number]: RecognitionResult };
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionConstructor = new () => Recognition;

const constructorOf = (): RecognitionConstructor | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/** Nigerian English first: it understands "naira", "danfo" and the accent better than the default. */
const LANGUAGE = "en-NG";
/** One tap is one sentence or so; it also stops by itself, so a forgotten microphone never stays open. */
const MAX_LISTEN_MS = 45_000;

export type SpeechProblem = "blocked" | "nothing" | "offline" | "other";
export type SpeechState = { supported: boolean; listening: boolean; problem: SpeechProblem | null };

/** What was already in the box, then what was just said, with one space (or nothing) between. */
export function composeSpoken(before: string, spoken: string): string {
  const said = spoken.trim().replace(/\s+/g, " ");
  if (!said) return before;
  const start = before.replace(/\s+$/, "");
  return start ? `${start} ${said}` : said.charAt(0).toUpperCase() + said.slice(1);
}

/** Maps what the browser reports to the three things a person can do something about. */
export function problemFor(error: string): SpeechProblem {
  if (error === "not-allowed" || error === "service-not-allowed") return "blocked";
  if (error === "no-speech") return "nothing";
  if (error === "network") return "offline";
  return "other";
}

/**
 * `toggle(current, onText)` starts listening (or stops, if it already is). While listening, every update calls `onText` with the
 * box's full new text: what was there before plus what has been said so far.
 */
export function useSpeech() {
  const [state, setState] = useState<SpeechState>({ supported: false, listening: false, problem: null });
  const rec = useRef<Recognition | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Checked after the page has loaded, so the server's page and the phone's agree on what was drawn first.
  useEffect(() => setState((s) => ({ ...s, supported: constructorOf() !== undefined })), []);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    rec.current?.stop();
  }, []);

  const toggle = useCallback(
    (current: string, onText: (text: string) => void) => {
      if (rec.current) return stop();
      const Recognition = constructorOf();
      if (!Recognition) return;
      const r = new Recognition();
      r.lang = LANGUAGE;
      // One utterance at a time: phones that repeat earlier words in a long run are avoided, and tapping again adds more.
      r.continuous = false;
      r.interimResults = true;
      let heard = false;
      r.onresult = (event) => {
        heard = true;
        let spoken = "";
        for (let i = 0; i < event.results.length; i++) spoken += `${event.results[i][0].transcript} `;
        onText(composeSpoken(current, spoken));
      };
      r.onerror = (event) => {
        if (event.error === "no-speech" || event.error === "aborted") return; // `onend` reports "nothing heard"
        setState((s) => ({ ...s, problem: problemFor(event.error) }));
      };
      r.onend = () => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        rec.current = null;
        setState((s) => ({ ...s, listening: false, problem: heard || s.problem ? s.problem : "nothing" }));
      };
      rec.current = r;
      setState((s) => ({ ...s, listening: true, problem: null }));
      try {
        r.start();
        timer.current = setTimeout(stop, MAX_LISTEN_MS);
      } catch {
        rec.current = null;
        setState((s) => ({ ...s, listening: false, problem: "other" }));
      }
    },
    [stop],
  );

  // Leaving the screen (or the page) must let go of the microphone.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      rec.current?.abort();
      rec.current = null;
    },
    [],
  );

  return { ...state, toggle, stop };
}
