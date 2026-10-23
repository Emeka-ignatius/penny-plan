/** A voice note is a few seconds of speech: long enough to say "rice 4500 yesterday", short enough to stay cheap. */
export const MAX_SECONDS = 20;
/** Anything shorter than this is a slip of the finger, not a sentence. */
export const MIN_SECONDS = 1;

/** In the order we prefer: what Android and desktop record, then what iPhone records. */
const PREFERRED_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

/** The first recording format this browser can make. Undefined lets the browser choose. */
export function pickMimeType(isSupported: (type: string) => boolean): string | undefined {
  return PREFERRED_TYPES.find((type) => isSupported(type));
}

/** The file name the API sees, so the format is clear. */
export function fileNameFor(mimeType: string): string {
  const base = mimeType.split(";")[0].toLowerCase();
  if (base.includes("mp4")) return "note.m4a";
  if (base.includes("ogg")) return "note.ogg";
  if (base.includes("wav")) return "note.wav";
  return "note.webm";
}

export const isTooShort = (elapsedMs: number) => elapsedMs < MIN_SECONDS * 1000;

/** 7 -> "0:07" */
export function formatElapsed(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
