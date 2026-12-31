import { Landmark, Trash2 } from "lucide-react";
import { describe, expect, it } from "vitest";
import { BUSINESS_CATEGORIES } from "@/lib/business/business-fields";
import { businessCopy } from "@/lib/messages/business-copy";
import { categoryName } from "../_lib/business-category-name";
import { COST_TILE_ORDER, COST_VISUALS, KIND_VISUALS, businessVisual } from "./business-visuals";

describe("business cost tiles", () => {
  it("shows every category the API knows, once each", () => {
    expect([...COST_TILE_ORDER].sort()).toEqual([...BUSINESS_CATEGORIES].sort());
    expect(new Set(COST_TILE_ORDER).size).toBe(COST_TILE_ORDER.length);
  });

  it("follows the owner's order (29 Dec 2026), four to a row, Other last", () => {
    expect(COST_TILE_ORDER.map((c) => categoryName(businessCopy, c))).toEqual([
      "Stock", "Packaging", "Transport", "Delivery & dispatch",
      "Gas & fuel", "Light & power", "Data & airtime", "Rent",
      "Staff", "Repairs", "Equipment", "Supplies",
      "Marketing", "Water", "Levies & tax", "Fees",
      "Spoilage", "Other",
    ]);
  });

  it("gives every category a name and a look", () => {
    for (const c of BUSINESS_CATEGORIES) {
      expect(categoryName(businessCopy, c), c).toBeTruthy();
      expect(COST_VISUALS[c], c).toBeDefined();
      expect(COST_VISUALS[c].colour, c).toMatch(/^var\(--pp-cat-[a-z]+\)$/);
    }
  });

  it("never uses one icon for two business meanings, nor the app's Delete or Bank icon", () => {
    const icons = [...Object.values(COST_VISUALS), ...Object.values(KIND_VISUALS)].map((v) => v.icon);
    expect(new Set(icons).size).toBe(icons.length);
    expect(icons).not.toContain(Trash2);
    expect(icons).not.toContain(Landmark);
  });

  it("draws a cost with no category as Other", () => {
    expect(businessVisual({ businessKind: "COST", businessCategory: null })).toBe(COST_VISUALS.OTHER);
    expect(businessVisual({ businessKind: "COST", businessCategory: "SPOILAGE" })).toBe(COST_VISUALS.SPOILAGE);
  });
});
