import { describe, expect, it } from "vitest";
import { passkeyCopy } from "./passkey-copy";
import { BLAME, JARGON } from "./rules";

/** Every line, including the ones that take a date. */
const lines = Object.values(passkeyCopy).flatMap((v) => (typeof v === "function" ? [v("21 Oct 2026")] : [v]));

describe("passkey wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("says where the fingerprint stays", () => {
    expect(passkeyCopy.body).toContain("stays on this phone");
    expect(passkeyCopy.manageIntro).toContain("stays on the device");
  });

  it("always reassures that the other ways in keep working", () => {
    expect(passkeyCopy.otherWays).toMatch(/Google/);
    expect(passkeyCopy.unsupported).toMatch(/Google/);
  });

  it("reads naturally with a date", () => {
    expect(passkeyCopy.addedOn("21 Oct 2026")).toBe("Added 21 Oct 2026");
  });
});
