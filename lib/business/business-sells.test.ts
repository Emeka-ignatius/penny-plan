import { describe, expect, it } from "vitest";

import { BUSINESS_SELLS, isBusinessSells, SALE_SUGGESTIONS, saleSuggestions, SELLS_NAME } from "./business-sells";

describe("business-sells", () => {
  it("names every choice and ends with Other", () => {
    expect(BUSINESS_SELLS.at(-1)).toBe("OTHER");
    for (const s of BUSINESS_SELLS) expect(SELLS_NAME[s].length).toBeGreaterThan(0);
  });

  it("gives suggestions for every choice but Other, with no repeats", () => {
    for (const s of BUSINESS_SELLS) {
      const list = SALE_SUGGESTIONS[s];
      if (s === "OTHER") expect(list).toEqual([]);
      else expect(list.length).toBeGreaterThanOrEqual(6);
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it("gives none before the business has said what it sells", () => {
    expect(saleSuggestions(null)).toEqual([]);
    expect(saleSuggestions(undefined)).toEqual([]);
    expect(saleSuggestions("FOOD")[0]).toBe("Jollof rice");
  });

  it("knows its own values", () => {
    expect(isBusinessSells("BEAUTY")).toBe(true);
    expect(isBusinessSells("beauty")).toBe(false);
    expect(isBusinessSells(3)).toBe(false);
  });
});
