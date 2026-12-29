import { describe, expect, it } from "vitest";
import { safeTodayKobo, wholeNaira } from "./whole-naira";

describe("whole naira for daily figures", () => {
  it("rounds down to the naira, never up", () => {
    expect(wholeNaira(285_714)).toBe(285_700); // ₦2,857.14 → ₦2,857
    expect(wholeNaira(285_799)).toBe(285_700);
    expect(wholeNaira(371_428.57)).toBe(371_400);
    expect(wholeNaira(320_000)).toBe(320_000);
  });
});

describe("safe to spend today", () => {
  it("shows whole naira, rounded down", () => expect(safeTodayKobo(285_714)).toBe(285_700));
  it("never goes below zero", () => expect(safeTodayKobo(-5_050)).toBe(0));
  it("says nothing when there is no figure", () => expect(safeTodayKobo(null)).toBeNull());
});
