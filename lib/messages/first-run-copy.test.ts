import { describe, expect, it } from "vitest";
import { firstRunCopy } from "./first-run-copy";
import { BLAME, JARGON } from "./rules";

const lines = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (typeof value === "function") return [(value as (a: number, b: number) => string)(1, 3), (value as (a: number, b: number) => string)(0, 3)].filter((s) => typeof s === "string");
  if (Array.isArray(value)) return value.flatMap(lines);
  if (value && typeof value === "object") return Object.values(value).flatMap(lines);
  return [];
};

// Floating hints and sample amounts are examples ("data 1000"), not sentences we say.
const { decor: _decor, safeSample: _safe, ...sentences } = firstRunCopy;

describe("desktop first-run wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines(sentences)) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("promises the three things the product plan promises", () => {
    expect(firstRunCopy.points.join(" ")).toMatch(/never hold or move your money/i);
    expect(firstRunCopy.points.join(" ")).toMatch(/only you can see/i);
  });

  it("lists exactly the four setup steps", () => {
    expect(firstRunCopy.steps).toHaveLength(4);
  });

  it("describes a preview for every way money can come in", () => {
    expect(Object.keys(firstRunCopy.previewIncome)).toEqual(["DAILY", "WEEKLY", "MONTHLY", "IRREGULAR"]);
  });

  it("reads naturally with none, one or several", () => {
    expect(firstRunCopy.pickedCount(0)).toBe("Nothing picked yet");
    expect(firstRunCopy.pickedCount(4)).toBe("4 picked");
    expect(firstRunCopy.channelsDone(0)).toBe("None added yet");
  });
});
