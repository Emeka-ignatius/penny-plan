import { describe, expect, it } from "vitest";
import { BUSINESS_KINDS, businessProblems, FROM_MY_BUSINESS_CATEGORY_ID, isDrawTwin, pairedEntryId, TYPE_FOR_KIND } from "./business-fields";

describe("the twin of a business withdrawal", () => {
  // The same id the API's owner-draw.unit.spec.ts uses; the API gives the same twin, so a withdrawal made on the phone meets its twin on the server.
  const DRAW = "5b4d0e3a-7c69-4f20-9d8c-3e4f5a6b7c8d";

  it("is another valid id, and the same function takes it back", () => {
    const twin = pairedEntryId(DRAW);
    expect(twin).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(twin.slice(0, 24)).toBe(DRAW.slice(0, 24)); // version and variant bits untouched
    expect(twin).not.toBe(DRAW);
    expect(pairedEntryId(twin)).toBe(DRAW);
  });

  it("matches the API's answer exactly", () => {
    // 3e4f5a6b7c8d xor 5ca1ab1e0d0d
    expect(pairedEntryId(DRAW)).toBe("5b4d0e3a-7c69-4f20-9d8c-62eef1757180");
  });

  it("is told apart by its category", () => {
    expect(isDrawTwin({ categoryId: FROM_MY_BUSINESS_CATEGORY_ID })).toBe(true);
    expect(isDrawTwin({ categoryId: "cat_food" })).toBe(false);
    expect(isDrawTwin({ categoryId: null })).toBe(false);
  });
});

describe("what a business entry must be", () => {
  it("money in or out follows the kind", () => {
    expect(BUSINESS_KINDS.map((k) => [k, TYPE_FOR_KIND[k]])).toEqual([["SALE", "INCOME"], ["COST", "EXPENSE"], ["CAPITAL_IN", "INCOME"], ["OWNER_DRAW", "EXPENSE"]]);
  });

  it.each([
    [{ type: "INCOME", businessKind: "SALE" }, 0],
    [{ type: "EXPENSE", businessKind: "COST", businessCategory: "STOCK" }, 0],
    [{ type: "INCOME", businessKind: "CAPITAL_IN" }, 0],
    [{ type: "EXPENSE", businessKind: "OWNER_DRAW" }, 0],
    [{ type: "EXPENSE" }, 0],
    [{ type: "EXPENSE", businessKind: "SALE" }, 1],
    [{ type: "INCOME", businessKind: "COST", businessCategory: "STOCK" }, 1],
    [{ type: "EXPENSE", businessKind: "COST" }, 1],
    [{ type: "INCOME", businessKind: "SALE", businessCategory: "STOCK" }, 1],
    [{ type: "EXPENSE", businessCategory: "STOCK" }, 1],
  ] as const)("%j has %i problems", (entry, count) => {
    expect(businessProblems(entry)).toHaveLength(count);
  });
});
