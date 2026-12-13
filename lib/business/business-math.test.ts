import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { allTimeFigures, marginPercent, periodFigures, totalsOf, type BusinessMathEntry, type BusinessTotals } from "./business-math";

const FIXTURE = path.join(process.cwd(), "test", "fixtures", "business-math.v1.json");
const raw = readFileSync(FIXTURE);
const fixture = JSON.parse(raw.toString("utf8")) as {
  periods: { name: string; from: string; to: string; entries: BusinessMathEntry[]; expect: unknown }[];
  allTime: { name: string; totals: BusinessTotals; openingCashKobo: number | null; expect: unknown }[];
  totals: { name: string; entries: BusinessMathEntry[]; expect: BusinessTotals }[];
};

describe("business maths on the shared fixture (the API must give the same answers)", () => {
  it("the fixture matches its recorded checksum (the API repo must hold a byte-identical copy)", () => {
    const recorded = readFileSync(FIXTURE.replace(".json", ".sha256"), "utf8").trim();
    expect(createHash("sha256").update(raw).digest("hex")).toBe(recorded);
  });

  it.each(fixture.periods.map((c) => [c.name, c] as const))("period: %s", (_name, c) => {
    expect(periodFigures(c.entries, c.from, c.to)).toEqual(c.expect);
  });

  it.each(fixture.allTime.map((c) => [c.name, c] as const))("all time: %s", (_name, c) => {
    expect(allTimeFigures(c.totals, c.openingCashKobo)).toEqual(c.expect);
  });

  it.each(fixture.totals.map((c) => [c.name, c] as const))("totals: %s", (_name, c) => {
    expect(totalsOf(c.entries)).toEqual(c.expect);
  });
});

describe("margin", () => {
  it("stays exact for sums far beyond what a float holds", () => {
    expect(marginPercent(1_000_000_000_000_001, 3_000_000_000_000_000)).toBe(33);
  });

  it("is null with no sales, and with sales below zero (never possible, never a crash)", () => {
    expect(marginPercent(-500, 0)).toBeNull();
    expect(marginPercent(-500, -1)).toBeNull();
  });
});
