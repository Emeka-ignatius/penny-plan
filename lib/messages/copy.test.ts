import { describe, expect, it } from "vitest";
import { homeCopy } from "./copy";
import type { Lang } from "./messages";
import { BLAME, JARGON } from "./rules";

/** Every line, including the ones that take a name or a count, tried with a few sample values. */
const strings = (lang: Lang): string[] => {
  const out: string[] = [];
  for (const v of Object.values(homeCopy(lang)) as unknown[]) {
    if (typeof v === "string") out.push(v);
    else if (typeof v === "function") {
      for (const arg of ["Ada Obi", 0, 1, 5]) {
        try {
          const r = (v as (x: unknown) => unknown)(arg);
          if (typeof r === "string") out.push(r);
        } catch {
          // this sample does not fit this line (a name where a count is wanted): skip it
        }
      }
    }
  }
  return out;
};

describe.each(["EN", "PCM"] as Lang[])("home screen wording (%s)", (lang) => {
  it("never shows technical words or blames", () => {
    for (const s of strings(lang)) {
      expect(s).not.toMatch(JARGON);
      expect(s).not.toMatch(BLAME);
    }
  });

  it("never uses a hard sentence for a single entry", () => {
    const c = homeCopy("EN");
    expect(c.waitingToSend(1)).toBe("1 entry is saved on your phone, waiting to send");
    expect(c.waitingToSend(3)).toBe("3 entries are saved on your phone, waiting to send");
    expect(c.needLook(1)).toBe("1 entry needs a look");
  });
});

describe("greeting", () => {
  it("uses the first name only, and copes with no name", () => {
    expect(homeCopy("EN").hello("Ada Obi")).toBe("Hello, Ada");
    expect(homeCopy("EN").hello(null)).toBe("Hello");
    expect(homeCopy("PCM").hello("Fusco")).toBe("How far, Fusco");
  });
});
