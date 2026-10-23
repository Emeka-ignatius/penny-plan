import { describe, expect, it } from "vitest";
import { notifyTestCopy as c } from "./notify-test-copy";
import { BLAME, JARGON } from "./rules";

const lines = (): string[] => [c.title, c.hint, c.send, c.sending, c.when, c.pushNotConfigured, ...Object.values(c.push), c.email.sent("ada@example.com"), c.email.sent(null), c.email.no_email, c.email.not_set_up, c.email.failed];

describe("notification test wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines()) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("covers every result the API can give, for both channels", () => {
    expect(Object.keys(c.push).sort()).toEqual(["failed", "gone", "no_phone", "not_set_up", "sent"]);
    expect(Object.keys(c.email).sort()).toEqual(["failed", "no_email", "not_set_up", "sent"]);
  });

  it("names the address the email went to, so the person knows where to look", () => {
    expect(c.email.sent("ada@example.com")).toContain("ada@example.com");
  });
});
