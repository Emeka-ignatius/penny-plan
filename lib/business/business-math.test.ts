import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BUSINESS_CATEGORIES } from "./business-fields";
import { allTimeFigures, CATEGORY_ORDER, COST_OF_GOODS, marginPercent, periodFigures, totalsOf, type BusinessMathEntry, type BusinessTotals } from "./business-math";

type Fixture = {
  periods: { name: string; from: string; to: string; entries: BusinessMathEntry[]; expect: unknown }[];
  allTime: { name: string; totals: BusinessTotals; openingCashKobo: number | null; expect: unknown }[];
  totals: { name: string; entries: BusinessMathEntry[]; expect: BusinessTotals }[];
};

// v2 (30 Dec 2026) adds eight cost categories; v1 is published and still passes unchanged, so both run (as in the API).
describe.each(["v1", "v2"])("business maths on the shared fixture %s (the API must give the same answers)", (version) => {
  const FIXTURE = path.join(process.cwd(), "test", "fixtures", `business-math.${version}.json`);
  const raw = readFileSync(FIXTURE);
  const fixture = JSON.parse(raw.toString("utf8")) as Fixture;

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

describe("the categories of 30 Dec 2026", () => {
  it("spoilage is cost of goods with stock and packaging; every other new category is a running cost", () => {
    expect([...COST_OF_GOODS].sort()).toEqual(["PACKAGING", "SPOILAGE", "STOCK"]);
    // worked by hand: sales 50,000; stock 20,000 + spoilage 2,500 = 22,500 cost of goods; delivery 1,500 + light 3,000 running
    const day = "2026-12-20";
    const f = periodFigures(
      [
        { kind: "SALE", category: null, amountKobo: 5_000_000, day },
        { kind: "COST", category: "STOCK", amountKobo: 2_000_000, day },
        { kind: "COST", category: "SPOILAGE", amountKobo: 250_000, day },
        { kind: "COST", category: "DELIVERY", amountKobo: 150_000, day },
        { kind: "COST", category: "ELECTRICITY", amountKobo: 300_000, day },
      ],
      day,
      day,
    );
    expect(f).toMatchObject({ costOfGoodsKobo: 2_250_000, operatingCostsKobo: 450_000, grossProfitKobo: 2_750_000, netProfitKobo: 2_300_000, marginPercent: 46 });
  });

  it("every category the API accepts has a place in the order, and the ten of v1 keep their order among themselves", () => {
    expect([...CATEGORY_ORDER].sort()).toEqual([...BUSINESS_CATEGORIES].sort());
    const v1 = ["STOCK", "PACKAGING", "TRANSPORT", "RENT", "STAFF", "UTILITIES", "EQUIPMENT", "MARKETING", "FEES", "OTHER"];
    expect(CATEGORY_ORDER.filter((c) => v1.includes(c))).toEqual(v1);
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
