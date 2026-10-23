import { describe, expect, it } from "vitest";
import { describeTest, type TestAnswer } from "./notify-test";

const answer = (over: Partial<TestAnswer> = {}): TestAnswer => ({ push: "sent", email: "sent", phones: 1, ...over });

describe("describeTest", () => {
  it("gives one line per channel, ticking the ones that worked", () => {
    const rows = describeTest(answer(), "ada@example.com");
    expect(rows.map((r) => [r.channel, r.ok])).toEqual([["push", true], ["email", true]]);
    expect(rows[1].text).toContain("ada@example.com");
  });

  it("flags what needs attention, with the next step in the words", () => {
    const rows = describeTest(answer({ push: "no_phone", email: "no_email" }), null);
    expect(rows.every((r) => !r.ok)).toBe(true);
    expect(rows[0].text).toMatch(/turn on notifications/i);
    expect(rows[1].text).toMatch(/no email address/i);
  });

  it("reads a working email even when there is no address to show", () => {
    expect(describeTest(answer(), null)[1].text).toMatch(/sent/i);
  });
});
