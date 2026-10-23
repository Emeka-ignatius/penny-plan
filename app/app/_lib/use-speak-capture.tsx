"use client";

import { useState } from "react";
import { useApp } from "@/app/app/_components/app-provider";
import { useAiConsent } from "@/app/app/_components/ai-consent";
import { friendlyError, kindWords, type FriendlyMessage } from "@/lib/messages/messages";
import { sendVoice } from "@/lib/queries/capture";
import { MicError, useVoiceRecorder, type Recording } from "./use-voice-recorder";
import { fileNameFor } from "./voice";
import type { CaptureResponse } from "./draft";

/**
 * One tap to start, one tap to finish: records a short voice note, sends it to be read, and hands the result to
 * `onRead`. Voice needs a connection and the person's agreement (asked once). Shared by the Home bar and the Add sheet,
 * so speaking behaves the same everywhere. Render `dialog` somewhere in the screen.
 */
export function useSpeakCapture(onRead: (capture: CaptureResponse) => void) {
  const { lang, diary } = useApp();
  const recorder = useVoiceRecorder();
  const { ensure: ensureConsent, dialog } = useAiConsent();
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState<FriendlyMessage | null>(null);

  async function onRecorded(recording: Recording) {
    if (recording.tooShort) return setProblem(kindWords("micTooShort", lang));
    setReading(true);
    try {
      onRead(await sendVoice(recording.blob, fileNameFor(recording.mimeType)));
    } catch (error) {
      setProblem(friendlyError(error, lang));
    } finally {
      setReading(false);
    }
  }

  async function toggle() {
    if (recorder.state === "recording") return recorder.stop();
    if (recorder.state === "starting" || reading) return;
    setProblem(null);
    if (!diary.online) return setProblem(friendlyError({ offline: true }, lang));
    if (!recorder.supported) return setProblem(kindWords("micUnsupported", lang));
    if (!(await ensureConsent())) return;
    try {
      await recorder.start((recording) => void onRecorded(recording));
    } catch (error) {
      setProblem(kindWords(error instanceof MicError && error.kind === "blocked" ? "micBlocked" : "micUnsupported", lang));
    }
  }

  return { state: recorder.state, seconds: recorder.seconds, reading, problem, toggle, dialog };
}
