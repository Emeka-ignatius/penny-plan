import { describe, expect, it } from "vitest";
import { adminCopy } from "@/lib/messages/admin-copy";
import { JARGON } from "@/lib/messages/rules";
import { answerLabel, percent, pmfNote, rowsFor, scale, shortDate, sourceLabel } from "./format";

type Line = (a: never, b: never) => string;
const calls = (v: unknown): string[] => (typeof v === "function" ? [(v as Line)(7 as never, 3 as never), (v as Line)("17 Nov" as never, 1 as never)] : [String(v)]);

describe("admin wording", () => {
  it("never shows technical words", () => {
    for (const line of Object.values(adminCopy).flatMap(calls)) expect(line).not.toMatch(JARGON);
  });
  it("promises counts only", () => {
    expect(adminCopy.intro).toContain("Counts only");
  });
});

describe("percent", () => {
  it("rounds, and shows a dash when there is nothing to divide by", () => {
    expect(percent(1, 3)).toBe("33%");
    expect(percent(2, 3)).toBe("67%");
    expect(percent(0, 5)).toBe("0%");
    expect(percent(0, 0)).toBe("-");
  });
});

describe("answers in the words people saw", () => {
  it("names choices, faces and WhatsApp problems", () => {
    expect(answerLabel("logHow", "voice_note")).toBe("Voice note");
    expect(answerLabel("ease", "4")).toBe("Easy");
    expect(answerLabel("features", "safe_to_spend")).toBe("Safe to spend today");
    expect(answerLabel("whatsappIssues", "debt_as_spend")).toBe("Saved a debt as a spend");
    expect(answerLabel("logHow", "not_yet")).toBe("I haven't logged anything yet");
  });
  it("falls back to the stored id rather than showing nothing", () => {
    expect(answerLabel("logHow", "retired_option")).toBe("retired_option");
    expect(answerLabel("unknown", "x")).toBe("x");
  });
});

describe("the rows of a question", () => {
  it("lists every choice in survey order, including ones nobody picked", () => {
    const rows = rowsFor("seeMoney", { a_lot: 3 });
    expect(rows.map((r) => [r.key, r.value])).toEqual([
      ["a_lot", 3],
      ["a_little", 0],
      ["not_yet", 0],
    ]);
  });
  it("keeps an old answer that is no longer on the survey, at the end", () => {
    expect(rowsFor("seeMoney", { a_lot: 1, gone: 2 }).map((r) => r.key)).toEqual(["a_lot", "a_little", "not_yet", "gone"]);
  });
  it("covers the five scores and the WhatsApp problems", () => {
    expect(rowsFor("ease", {}).map((r) => r.key)).toEqual(["1", "2", "3", "4", "5"]);
    expect(rowsFor("whatsappIssues", {}).map((r) => r.key)).toEqual(["amount", "category", "joined", "debt_as_spend", "slow"]);
  });
});

describe("how far to trust the share", () => {
  it("says so when there are few answers, and nothing once there are enough", () => {
    expect(pmfNote(0)).toBe(adminCopy.pmfNone);
    expect(pmfNote(12)).toContain("12");
    expect(pmfNote(39)).not.toBeNull();
    expect(pmfNote(40)).toBeNull();
  });
});

describe("small helpers", () => {
  it("writes a calendar day the same everywhere", () => {
    expect(shortDate("2026-11-17")).toBe("17 Nov");
    expect(shortDate("2026-01-05")).toBe("5 Jan");
  });
  it("scales to the biggest, with a sliver for anything above zero", () => {
    expect(scale(10, 10)).toBe(100);
    expect(scale(5, 10)).toBe(50);
    expect(scale(1, 1000)).toBe(3);
    expect(scale(0, 10)).toBe(0);
    expect(scale(5, 0)).toBe(0);
  });
  it("shows direct in words and other sources as written", () => {
    expect(sourceLabel("direct")).toBe("Direct");
    expect(sourceLabel("tiktok")).toBe("tiktok");
  });
});
