import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { hasSignal, readBusinessWords, type BusinessWords } from "./business-words";

const FIXTURE = path.join(process.cwd(), "test", "fixtures", "business-phrases.v1.json");
const raw = readFileSync(FIXTURE);
const fixture = JSON.parse(raw.toString("utf8")) as {
  readings: { text: string; type: "INCOME" | "EXPENSE" | null; expect: BusinessWords }[];
};

describe("business words on the shared fixture (the web may decline, never disagree with the API)", () => {
  it("the fixture matches its recorded checksum (the API repo must hold a byte-identical copy)", () => {
    const recorded = readFileSync(FIXTURE.replace(".json", ".sha256"), "utf8").trim();
    expect(createHash("sha256").update(raw).digest("hex")).toBe(recorded);
  });

  it.each(fixture.readings.map((c) => [c.text, c] as const))("%s", (_text, c) => {
    const got = readBusinessWords(c.text, c.type);
    // everything but the cost category must be exactly what the API says
    expect({ ...got, category: undefined }).toEqual({ ...c.expect, category: undefined });
    // the category: the same one, or "I don't know" (the API's personal-word fallback and OTHER are not on the phone)
    expect([c.expect.category, null]).toContain(got.category);
  });

  it("declines only where the API's answer came from its personal-word fallback or OTHER", () => {
    const declined = fixture.readings.filter((c) => c.expect.kind === "COST" && readBusinessWords(c.text, c.type).category === null);
    // "b 5000" is the fixture's case of a cost no rule names; if more of them decline, a rule has drifted from the API's
    expect(declined.map((c) => c.text)).toEqual(["b 5000"]);
    expect(declined.every((c) => c.expect.category === "OTHER")).toBe(true);
  });

  it("names a category for every cost the fixture expects a named category for", () => {
    const named = fixture.readings.filter((c) => c.expect.kind === "COST" && c.expect.category !== "OTHER");
    expect(named.length).toBeGreaterThan(15);
    for (const c of named) expect(readBusinessWords(c.text, c.type).category, c.text).toBe(c.expect.category);
  });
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
