"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/app/app/_components/app-provider";
import { useAiConsent } from "@/app/app/_components/ai-consent";
import { friendlyError, kindWords, type FriendlyMessage } from "@/lib/messages/messages";
import { sendReceipt } from "@/lib/queries/capture";
import { PhotoError, preparePhoto } from "./receipt-photo";
import type { CaptureResponse } from "./draft";

/**
 * A photo of a receipt, shrunk on the phone, sent to be read, and handed back as the same draft typing gives. Asks the
 * person's agreement once, needs a connection (and says so calmly), and keeps the photo only on the screen while it is read.
 * Render `dialog` somewhere in the screen.
 */
export function useReceiptCapture(onRead: (capture: CaptureResponse) => void) {
  const { lang, diary } = useApp();
  const { ensure, dialog } = useAiConsent();
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState<FriendlyMessage | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  // a PDF cannot be drawn as a picture: show its name instead of a broken image
  const [fileName, setFileName] = useState<string | null>(null);
  const url = useRef<string | null>(null);

  const forget = () => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    setPreview(null);
    setFileName(null);
  };
  useEffect(() => forget, []);

  async function pick(file: File) {
    if (reading) return;
    setProblem(null);
    if (!diary.online) return setProblem(friendlyError({ offline: true }, lang));
    if (!(await ensure())) return;

    let photo: Blob;
    try {
      photo = await preparePhoto(file);
    } catch (error) {
      return setProblem(kindWords(error instanceof PhotoError && error.kind === "too-big" ? "photoTooBig" : "photoNotAPhoto", lang));
    }
    forget();
    if (photo.type.startsWith("image/")) {
      url.current = URL.createObjectURL(photo);
      setPreview(url.current);
    } else {
      setFileName(file.name);
    }
    setReading(true);
    try {
      onRead(await sendReceipt(photo));
    } catch (error) {
      setProblem(friendlyError(error, lang));
    } finally {
      setReading(false);
      forget(); // the picture is not kept, here or on the server
    }
  }

  return { reading, problem, preview, fileName, pick, dialog };
}
