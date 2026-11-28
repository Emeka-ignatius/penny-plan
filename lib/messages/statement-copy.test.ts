import { describe, expect, it } from "vitest";
import { BLAME, JARGON } from "./rules";
import { statementCopy } from "./statement-copy";

const lines = Object.values(statementCopy).map((v) => (typeof v === "function" ? v("a***@gmail.com") : v));

describe("statement wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("says where it was sent", () => {
    expect(statementCopy.sent("a***@gmail.com")).toBe("Sent to a***@gmail.com. Check your inbox.");
  });
});
