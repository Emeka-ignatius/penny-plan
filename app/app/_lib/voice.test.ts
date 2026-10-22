import { describe, expect, it } from "vitest";
import { MAX_SECONDS, fileNameFor, formatElapsed, isTooShort, pickMimeType } from "./voice";

describe("choosing a recording format", () => {
  it("prefers webm/opus, then webm, then mp4 (iPhone), then ogg", () => {
    expect(pickMimeType(() => true)).toBe("audio/webm;codecs=opus");
    expect(pickMimeType((t) => t === "audio/mp4")).toBe("audio/mp4");
    expect(pickMimeType((t) => t.startsWith("audio/ogg"))).toBe("audio/ogg;codecs=opus");
  });
  it("lets the browser choose when none of ours is supported", () => expect(pickMimeType(() => false)).toBeUndefined());
  it("names the file for its format", () => {
    expect(fileNameFor("audio/webm;codecs=opus")).toBe("note.webm");
    expect(fileNameFor("audio/mp4")).toBe("note.m4a");
    expect(fileNameFor("audio/ogg;codecs=opus")).toBe("note.ogg");
    expect(fileNameFor("")).toBe("note.webm");
  });
});

describe("timing", () => {
  it("treats under a second as a slip, not a sentence", () => {
    expect(isTooShort(400)).toBe(true);
    expect(isTooShort(1000)).toBe(false);
  });
  it("shows elapsed time as minutes and seconds", () => {
    expect(formatElapsed(0)).toBe("0:00");
    expect(formatElapsed(7)).toBe("0:07");
    expect(formatElapsed(65.9)).toBe("1:05");
    expect(formatElapsed(-3)).toBe("0:00");
  });
  it("keeps notes short", () => expect(MAX_SECONDS).toBeLessThanOrEqual(30));
});
