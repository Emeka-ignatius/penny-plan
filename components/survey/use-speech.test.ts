import { describe, expect, it } from "vitest";
import { composeSpoken, problemFor } from "./use-speech";

describe("putting spoken words into the box", () => {
  it("starts a sentence with a capital when the box is empty", () => {
    expect(composeSpoken("", "savings goals for my family")).toBe("Savings goals for my family");
  });

  it("adds to what was already typed, after one space", () => {
    expect(composeSpoken("Bill reminders", "and ajo records")).toBe("Bill reminders and ajo records");
    expect(composeSpoken("Bill reminders   ", "ajo records")).toBe("Bill reminders ajo records");
  });

  it("tidies the spaces in what was heard, and changes nothing when nothing was heard", () => {
    expect(composeSpoken("", "  a   wish  ")).toBe("A wish");
    expect(composeSpoken("Already here", "   ")).toBe("Already here");
    expect(composeSpoken("", "")).toBe("");
  });

  it("gives the same answer however many times the browser repeats the update", () => {
    const before = "I wish it could";
    expect(composeSpoken(before, "remind me")).toBe(composeSpoken(before, "remind me"));
    expect(composeSpoken(before, "remind me about bills")).toBe("I wish it could remind me about bills");
  });
});

describe("what a microphone problem means to a person", () => {
  it("separates 'blocked', 'heard nothing' and 'no connection'", () => {
    expect(problemFor("not-allowed")).toBe("blocked");
    expect(problemFor("service-not-allowed")).toBe("blocked");
    expect(problemFor("no-speech")).toBe("nothing");
    expect(problemFor("network")).toBe("offline");
  });

  it("calls anything else a general problem", () => {
    expect(problemFor("audio-capture")).toBe("other");
    expect(problemFor("aborted")).toBe("other");
    expect(problemFor("something-new")).toBe("other");
  });
});
