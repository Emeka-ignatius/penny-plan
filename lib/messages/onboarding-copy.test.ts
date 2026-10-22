import { describe, expect, it } from "vitest";
import { BLAME, JARGON } from "./rules";
import { onboardingCopy } from "./onboarding-copy";

const lines = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (typeof value === "function") {
    const out: string[] = [];
    for (const args of [["Ada"], [null], [1, 3], [[]], [["OPay", "Cash"]], [["a", "b", "c", "d", "e"]]]) {
      try {
        const r = (value as (...x: unknown[]) => unknown)(...args);
        if (typeof r === "string" && !/undefined|NaN/.test(r)) out.push(r);
      } catch {
        // this sample does not fit this line
      }
    }
    return out;
  }
  if (Array.isArray(value)) return value.flatMap(lines);
  if (value && typeof value === "object") return Object.values(value).flatMap(lines);
  return [];
};

// Things people type, not things we say: amounts like "airtime 500" would look like a status code to the word check.
const { examples: _examples, firstPlaceholder: _placeholder, ...sentences } = onboardingCopy;

describe("onboarding wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines(sentences)) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("never suggests PennyPlan holds, moves or connects to money", () => {
    for (const line of lines(onboardingCopy)) expect(line).not.toMatch(/\b(deposit|withdraw|send money|fund your|link your bank|connect your bank)\b/i);
  });

  it("asks only what the product plan allows: name and language, income, channels, first spend", () => {
    expect(Object.keys(onboardingCopy.income)).toEqual(["DAILY", "WEEKLY", "MONTHLY", "IRREGULAR"]);
    expect(Object.keys(onboardingCopy.languages)).toEqual(["EN", "PCM", "YO", "IG", "HA"]);
  });

  it("reads naturally with and without a name", () => {
    expect(onboardingCopy.incomeTitle("Ada")).toBe("How does money come in, Ada?");
    expect(onboardingCopy.incomeTitle(null)).toBe("How does money come in?");
    expect(onboardingCopy.picked([])).toContain("later");
    expect(onboardingCopy.picked(["OPay", "Cash"])).toBe("2 picked · OPay, Cash");
  });
});
