import { describe, expect, it } from "vitest";
import { homeCopy } from "./copy";
import type { Lang } from "./messages";
import { BLAME, JARGON } from "./rules";

/** Every string inside a list or a group of lines, however deep (the milestone names and descriptions are groups inside a group). */
const flat = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(flat) : []);

/** Every line, including the ones that take a name or a count, tried with a few sample values. */
const strings = (lang: Lang): string[] => {
  const out: string[] = [];
  for (const v of Object.values(homeCopy(lang)) as unknown[]) {
    if (typeof v === "string") out.push(v);
    else if (v && typeof v === "object") out.push(...flat(v));
    else if (typeof v === "function") {
      for (const args of [["Ada Obi"], [0], [1], [5], [50], ["WEEK"], ["MONTH"], ["₦3,200", "WEEK", 3], ["₦3,200", "MONTH", 1], ["Today", "₦6,300"], ["bus", "₦300"], ["₦7,800", "week"], ["Last week", "₦9,200"], ["Food", "this month"], ["₦700", "Food", "this month", 3], ["₦700", "this month", 3], ["₦700", "this month"], ["Food", "₦700", 38, "this month"], ["Food", "₦100", 5, "₦700", "this month"], [4, 7], ["₦900", 3], ["₦300", 3, "this week"], ["Food", 5]]) {
        try {
          const r = (v as (...x: unknown[]) => unknown)(...args);
          // a sample that does not fit this line (a name where a count is wanted) shows up as undefined/NaN: skip it
          if (typeof r === "string" && !/undefined|NaN/.test(r)) out.push(r);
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

describe("lines that take amounts", () => {
  it("reads naturally", () => {
    const c = homeCopy("EN");
    expect(c.leftFor("₦9,600", "WEEK", 3)).toBe("₦9,600 left for the week · 3 days to go");
    expect(c.leftFor("₦9,600", "MONTH", 1)).toBe("₦9,600 left for the month · 1 day to go");
    expect(c.streakLine(0)).toBe("Log something today to start your streak");
    expect(c.streakLine(1)).toBe("1 day logged in a row");
    expect(c.streakLine(3)).toBe("3 days logged in a row");
    expect(c.dayTotal("Today", "₦6,300")).toBe("Today · ₦6,300");
  });
});
