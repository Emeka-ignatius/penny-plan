import { describe, expect, it } from "vitest";
import { notifyCopy } from "./notify-copy";
import { BLAME, JARGON } from "./rules";

describe("notification notes wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of Object.values(notifyCopy)) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("tells the person where to allow notifications, and how to make them pop up", () => {
    expect(notifyCopy.blocked).toMatch(/settings/i);
    expect(notifyCopy.androidTip).toMatch(/Pop on screen/);
  });
});
