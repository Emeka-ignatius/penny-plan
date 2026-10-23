import { describe, expect, it } from "vitest";
import { BLAME, JARGON } from "./rules";
import { tourCopy } from "./tour-copy";

const lines = (): string[] => {
  const out: string[] = [tourCopy.next, tourCopy.done, tourCopy.skip, tourCopy.stepOf(1, 4), tourCopy.dialogLabel, tourCopy.replayTitle, tourCopy.replayHint, tourCopy.replayDone, tourCopy.replayFailed];
  for (const steps of Object.values(tourCopy.tours)) for (const s of steps) out.push(s.title, s.body);
  return out;
};

describe("tour wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines()) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("keeps every tour short: at most four stops, each title short and each explanation brief", () => {
    for (const steps of Object.values(tourCopy.tours)) {
      expect(steps.length).toBeGreaterThanOrEqual(1);
      expect(steps.length).toBeLessThanOrEqual(4);
      for (const s of steps) {
        expect(s.title.length).toBeLessThanOrEqual(40);
        expect(s.body.length).toBeLessThanOrEqual(130);
      }
    }
  });

  it("points every stop at a different named element within its tour", () => {
    for (const steps of Object.values(tourCopy.tours)) expect(new Set(steps.map((s) => s.target)).size).toBe(steps.length);
  });

  it("never suggests PennyPlan holds or moves money", () => {
    for (const line of lines()) expect(line).not.toMatch(/\b(deposit|withdraw|send money|fund your|balance in pennyplan)\b/i);
  });
});
