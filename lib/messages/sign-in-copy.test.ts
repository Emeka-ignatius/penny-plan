import { describe, expect, it } from "vitest";
import { BLAME, JARGON } from "./rules";
import { signInCopy } from "./sign-in-copy";

/** Every line, however nested, including the ones that take an email or a number of seconds. */
const lines = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (typeof value === "function") return [(value as (x: never) => string)("ada@example.com" as never), (value as (x: never) => string)(30 as never)];
  if (Array.isArray(value)) return value.flatMap(lines);
  if (value && typeof value === "object") return Object.values(value).flatMap(lines);
  return [];
};

// The picture at the top shows example spends and amounts, not sentences we say.
const { previewSpends: _spends, previewSafeAmount: _amount, ...sentences } = signInCopy;

describe("sign-in wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines(sentences)) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("never asks for a password or a code, and never suggests PennyPlan holds money", () => {
    for (const line of lines(signInCopy)) {
      expect(line).not.toMatch(/\b(otp|sms|pin)\b/i);
      expect(line).not.toMatch(/\b(deposit|withdraw|wallet balance|fund)\b/i);
    }
  });

  it("says where the link was sent and how long it works", () => {
    const body = signInCopy.sentBody("ada@example.com");
    expect(body).toContain("ada@example.com");
    expect(body).toContain("10 minutes");
  });

  it("shows two example spends and the safe-to-spend card from the design", () => {
    expect(signInCopy.previewSpends).toHaveLength(2);
    expect(signInCopy.previewSafeLabel).toMatch(/safe to spend/i);
  });
});
