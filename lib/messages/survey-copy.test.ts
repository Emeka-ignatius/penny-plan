import { describe, expect, it } from "vitest";
import { JARGON } from "./rules";
import { surveyCopy, surveyQuestions, WHATSAPP_ISSUE_CHOICES, type Choice } from "./survey-copy";

const calls = (v: unknown): string[] => (typeof v === "function" ? [(v as (a: number, b: number) => string)(7, 7), (v as (a: number, b: number) => string)(0, 7)] : Array.isArray(v) ? v : [String(v)]);
const lines = [...Object.values(surveyCopy).flatMap(calls), ...surveyQuestions.flatMap((q) => [q.title, q.step, ...("help" in q && q.help ? [q.help] : [])])];

describe("survey wording", () => {
  // The BLAME words ("wrong") are not checked here: "Wrong amount" is what Penny did, said by the person, never said TO them.
  it("never shows technical words", () => {
    for (const line of lines) expect(line).not.toMatch(JARGON);
  });

  it("keeps the ids the API accepts, with no repeats inside a question", () => {
    for (const q of surveyQuestions) {
      if (q.kind !== "single" && q.kind !== "multi") continue;
      const ids = [...q.choices, ...(q.kind === "single" && q.none ? [q.none] : [])].map((c: Choice) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    expect(surveyQuestions.map((q) => q.id)).toEqual(["logHow", "ease", "features", "whatsapp", "seeMoney", "wish", "disappointed"]);
    expect(WHATSAPP_ISSUE_CHOICES.map((c) => c.id)).toEqual(["amount", "category", "joined", "debt_as_spend", "slow"]);
  });

  it("has a face for each score from 1 to 5", () => {
    const ease = surveyQuestions.find((q) => q.id === "ease");
    expect(ease?.kind === "scale" && ease.faces.map((f) => f.value)).toEqual([1, 2, 3, 4, 5]);
  });

  it("promises what the API does: answers go to the team, nothing changes the account", () => {
    expect(surveyCopy.introPrivacy).toContain("only to the PennyPlan team");
    expect(surveyCopy.closingNote).toContain("changes your account");
  });
});
