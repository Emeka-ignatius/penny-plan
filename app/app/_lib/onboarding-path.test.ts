import { describe, expect, it } from "vitest";
import { effectiveUse, resumeAt, setupScreens } from "./onboarding-path";

describe("the setup screens", () => {
  it("My spending is the same four screens as before, and so is someone never asked", () => {
    for (const use of ["PERSONAL", null, undefined] as const) expect(setupScreens(use)).toEqual(["name", "income", "channels", "first"]);
  });
  it("My business is four screens (B3-Start, B2-SetupBusiness, B3-Channels, B2-FirstSale), with no question about personal money", () => {
    expect(setupScreens("BUSINESS")).toEqual(["name", "business", "channels", "sale"]);
  });
  it("Both is four screens: the business, then their own money on one screen", () => {
    expect(setupScreens("BOTH")).toEqual(["name", "business", "money", "sale"]);
  });
  it("no path has more than four", () => {
    for (const use of ["PERSONAL", "BUSINESS", "BOTH"] as const) expect(setupScreens(use).length).toBeLessThanOrEqual(4);
  });
});

describe("coming back to finish", () => {
  it("starts at the beginning when nothing was chosen, or for My spending", () => {
    expect(resumeAt({ useFor: null, hasBusiness: false })).toEqual({ step: 1, stamp: false });
    expect(resumeAt({ useFor: "PERSONAL", hasBusiness: true })).toEqual({ step: 1, stamp: false });
  });
  it("asks for the business when it was not made yet", () => {
    expect(resumeAt({ useFor: "BOTH", hasBusiness: false })).toEqual({ step: 2, stamp: false });
    expect(resumeAt({ useFor: "BUSINESS", hasBusiness: false })).toEqual({ step: 2, stamp: false });
  });
  it("Both with a business carries on to their own money", () => {
    expect(resumeAt({ useFor: "BOTH", hasBusiness: true })).toEqual({ step: 3, stamp: false });
  });
  it("business only with a business is finished: mark it and offer where sales and costs go, then the first sale", () => {
    expect(resumeAt({ useFor: "BUSINESS", hasBusiness: true })).toEqual({ step: 3, stamp: true });
  });
});

describe("effective use (the table in section 6 of the spec)", () => {
  it.each([
    [null, false, "personal"],
    [null, true, "both"],
    ["PERSONAL", true, "both"],
    ["PERSONAL", false, "personal"],
    ["BUSINESS", true, "business"],
    ["BUSINESS", false, "personal"],
    ["BOTH", true, "both"],
    ["BOTH", false, "personal"],
  ] as const)("useFor %s, business on %s: %s", (useFor, on, expected) => {
    expect(effectiveUse(useFor, on)).toBe(expected);
  });
});
