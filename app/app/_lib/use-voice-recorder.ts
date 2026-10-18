"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_SECONDS, isTooShort, pickMimeType } from "./voice";

export type RecorderState = "idle" | "starting" | "recording";

export interface Recording {
  blob: Blob;
  mimeType: string;
  /** under a second: a slip of the finger, not a sentence */
  tooShort: boolean;
}

/** Why recording could not start, in terms a screen can answer kindly. */
export class MicError extends Error {
  constructor(readonly kind: "blocked" | "unsupported") {
    super(kind);
    this.name = "MicError";
  }
}

/**
 * Records one short voice note from the microphone. Start it, then stop it (or it stops itself after 20 seconds), and
 * the finished recording is handed to `onFinish`. The microphone is released the moment recording ends. Nothing is
 * uploaded or kept here.
 */
export function useVoiceRecorder() {
  const [state, setState] = useState<RecorderState>("idle");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const supported = typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);

  const release = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    recorder.current = null;
    setState("idle");
    setSeconds(0);
  }, []);

  const start = useCallback(
    async (onFinish: (recording: Recording) => void) => {
      if (!supported) throw new MicError("unsupported");
      setState("starting");
      try {
        stream.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch (error) {
        setState("idle");
        // "NotAllowedError" is the person (or their browser) saying no; anything else means no usable microphone.
        throw new MicError(error instanceof DOMException && error.name === "NotAllowedError" ? "blocked" : "unsupported");
      }
      const mimeType = pickMimeType((t) => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(stream.current, mimeType ? { mimeType } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunks.current.push(e.data);
      rec.onstop = () => {
        const elapsed = Date.now() - startedAt.current;
        const type = rec.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunks.current, { type });
        release();
        onFinish({ blob, mimeType: type, tooShort: isTooShort(elapsed) || blob.size < 1000 });
      };
      recorder.current = rec;
      startedAt.current = Date.now();
      rec.start();
      setState("recording");
      timer.current = setInterval(() => {
        const s = Math.floor((Date.now() - startedAt.current) / 1000);
        setSeconds(s);
        if (s >= MAX_SECONDS && rec.state === "recording") rec.stop();
      }, 250);
    },
    [supported, release],
  );

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  // Leaving the screen mid-recording must let go of the microphone.
  useEffect(() => release, [release]);

  return { state, seconds, supported, start, stop };
}
