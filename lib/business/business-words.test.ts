import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { costCategoryFromWords, hasSignal, readBusinessWords, type BusinessWords } from "./business-words";

type Fixture = { readings: { text: string; type: "INCOME" | "EXPENSE" | null; expect: BusinessWords }[] };
const load = (version: string) => {
  const file = path.join(process.cwd(), "test", "fixtures", `business-phrases.${version}.json`);
  const raw = readFileSync(file);
  return { file, raw, fixture: JSON.parse(raw.toString("utf8")) as Fixture };
};

/**
 * v1 readings that the categories of 30 Dec 2026 read better: the same list as the API's `business.unit.spec.ts`. v1 is published and
 * never edited, so the change is listed here (and repeated, with the new answer, in v2). Nothing else in v1 changed.
 */
const V1_NOW_READS: Record<string, BusinessWords["category"]> = {
  "biz light bill 10000": "ELECTRICITY", // was UTILITIES: light has its own category
  "fuel for delivery bike 2000": "DELIVERY", // was TRANSPORT: delivery has its own category
};

describe.each(["v1", "v2"])("business words on the shared fixture %s (the web may decline, never disagree with the API)", (version) => {
  const { file, raw, fixture } = load(version);
  const changed: Record<string, BusinessWords["category"]> = version === "v1" ? V1_NOW_READS : {};
  const want = (c: Fixture["readings"][number]): BusinessWords => (c.text in changed ? { ...c.expect, category: changed[c.text] } : c.expect);

  it("the fixture matches its recorded checksum (the API repo must hold a byte-identical copy)", () => {
    const recorded = readFileSync(file.replace(".json", ".sha256"), "utf8").trim();
    expect(createHash("sha256").update(raw).digest("hex")).toBe(recorded);
  });

  it.each(fixture.readings.map((c) => [c.text, c] as const))("%s", (_text, c) => {
    const got = readBusinessWords(c.text, c.type);
    const expected = want(c);
    // everything but the cost category must be exactly what the API says
    expect({ ...got, category: undefined }).toEqual({ ...expected, category: undefined });
    // the category: the same one, or "I don't know" (the API's personal-word fallback and OTHER are not on the phone)
    expect([expected.category, null]).toContain(got.category);
  });

  it("declines only where the API's answer came from its personal-word fallback or OTHER", () => {
    const declined = fixture.readings.filter((c) => c.expect.kind === "COST" && readBusinessWords(c.text, c.type).category === null);
    // "b 5000" is the fixtures' one cost no rule names; if more of them decline, a rule has drifted from the API's
    expect(declined.map((c) => c.text)).toEqual(["b 5000"]);
    expect(declined.every((c) => want(c).category === "OTHER")).toBe(true);
  });

  it("names a category for every cost the fixture expects a named category for", () => {
    const named = fixture.readings.filter((c) => c.expect.kind === "COST" && want(c).category !== "OTHER");
    expect(named.length).toBeGreaterThan(15);
    for (const c of named) expect(readBusinessWords(c.text, c.type).category, c.text).toBe(want(c).category);
  });
});

it("v1's changed readings really changed, and v2 holds every v1 reading with its answer now (the same check as the API's)", () => {
  const v1 = load("v1").fixture;
  const v2 = load("v2").fixture;
  for (const [text, category] of Object.entries(V1_NOW_READS)) {
    expect(v1.readings.find((r) => r.text === text)?.expect.category).not.toBe(category);
    expect(v2.readings.find((r) => r.text === text)?.expect.category).toBe(category);
  }
  expect(v2.readings.slice(0, v1.readings.length).map((r) => r.text)).toEqual(v1.readings.map((r) => r.text));
});

describe("what the sheet takes from the words", () => {
  it("a bare number says nothing about the kind, so the sheet keeps its tab", () => {
    expect(hasSignal(readBusinessWords("5000", null))).toBe(false);
    expect(hasSignal(readBusinessWords("b 5000", null))).toBe(false);
  });

  it("business words and cost words do", () => {
    expect(hasSignal(readBusinessWords("sold 15000", null))).toBe(true);
    expect(hasSignal(readBusinessWords("invested 200k", null))).toBe(true);
    expect(hasSignal(readBusinessWords("took 10k from business", null))).toBe(true);
    expect(hasSignal(readBusinessWords("shop rent 50k", null))).toBe(true);
  });

  it("a sales girl is staff, not a sale", () => {
    expect(readBusinessWords("salary for my sales girl 25000", null)).toMatchObject({ kind: "COST", category: "STAFF" });
  });
});

describe("the eight categories added 30 Dec 2026", () => {
  it.each([
    ["dispatch 2500", "DELIVERY"],
    ["waybill to Abuja 4000", "DELIVERY"],
    ["NEPA bill 8000", "ELECTRICITY"],
    ["prepaid units 5000", "ELECTRICITY"],
    ["recharge card 1000", "DATA_AIRTIME"],
    ["mechanic 6000", "REPAIRS"],
    ["fix generator 7000", "REPAIRS"],
    ["soap and detergent 1500", "SUPPLIES"],
    ["restock soap 20000", "STOCK"],
    ["borehole 3000", "WATER"],
    ["market levy 500", "LEVIES"],
    ["union dues 2000", "LEVIES"],
    ["tomatoes went bad 4000", "SPOILAGE"],
    ["expired drinks 3000", "SPOILAGE"],
    ["fuel for gen 5000", "UTILITIES"],
  ] as const)("%s is %s", (text, category) => {
    expect(costCategoryFromWords(text)).toBe(category);
  });

  // The API writes these two with a lookbehind ("rider" unless after okada/bike/keke; "ticket" unless after bus/train/...); the web
  // writes them without one (ES2017). The same answers either way:
  it.each([
    ["rider 1500", "DELIVERY"],
    ["paid the rider 1500", "DELIVERY"],
    ["okada rider 500", "TRANSPORT"],
    ["bike riders 800", "TRANSPORT"],
    ["ticket 200", "LEVIES"],
    ["council ticket 200", "LEVIES"],
    ["market ticket 200", "LEVIES"],
    ["bus ticket 300", "TRANSPORT"],
    ["ferry tickets 1200", "TRANSPORT"],
  ] as const)("%s is %s, as the API's lookbehind reads it", (text, category) => {
    expect(costCategoryFromWords(text)).toBe(category);
  });

  it("reads the words the same as the API's lookbehind, word by word", () => {
    const api = (before: string, word: string) => new RegExp(String.raw`\b((?<!(${before}) )(${word}))\b`);
    const words = ["okada", "bike", "keke", "xokada", "okadas", "the", "2000", "bus", "minibus", "train", "flight", "plane", "boat", "ferry", "market"];
    const cases: string[] = [];
    for (const a of words) for (const w of ["rider", "riders", "ticket", "tickets"]) cases.push(`${w}`, `${a} ${w}`, `${a} ${w} 500`, `paid ${a} ${w}`);
    for (const text of cases) {
      const rider = api("okada|bike|keke", "riders?").test(text);
      const ticket = api("bus|train|flight|plane|boat|ferry", "tickets?").test(text);
      const got = costCategoryFromWords(text);
      if (rider) expect(got, text).toBe("DELIVERY");
      else if (/rider/.test(text)) expect(got, text).not.toBe("DELIVERY");
      if (ticket && !/rider/.test(text)) expect(got, text).toBe("LEVIES");
      else if (/ticket/.test(text)) expect(got, text).not.toBe("LEVIES");
    }
  });
});
