import { describe, expect, it } from "vitest";
import { CATEGORY_VISUALS, categoryKeyFromId, visualFor } from "./category-icons";

/** The built-in category keys the API seeds (penny-plan-backend: default-categories.ts). */
const API_KEYS = [
  "airtime_data", "transport", "transport_bus", "transport_keke", "transport_okada", "transport_ride_hailing", "food",
  "money_given", "money_given_family", "money_given_gifts", "pos_bank_charges", "ajo_contributions", "rent", "school_fees",
  "religious_giving", "business_stock", "utilities", "health", "shopping", "other_expense", "salary_wages", "business_sales", "gifts_received", "other_income",
];

describe("category icons", () => {
  it("covers every built-in category", () => {
    for (const key of API_KEYS) expect(CATEGORY_VISUALS[key], key).toBeDefined();
  });

  it("never uses the same icon for two meanings", () => {
    const seen = new Map<unknown, string>();
    for (const [key, v] of Object.entries(CATEGORY_VISUALS)) {
      expect(seen.get(v.icon), `${key} repeats the icon of ${seen.get(v.icon)}`).toBeUndefined();
      seen.set(v.icon, key);
    }
  });

  it("reads the key from a built-in id and gives custom categories a calm fallback", () => {
    expect(categoryKeyFromId("cat_transport_keke")).toBe("transport_keke");
    expect(categoryKeyFromId("ckx123")).toBeNull();
    expect(categoryKeyFromId(null)).toBeNull();
    expect(visualFor("ckx123", "EXPENSE")).toBe(CATEGORY_VISUALS.other_expense);
    expect(visualFor(null, "INCOME")).toBe(CATEGORY_VISUALS.other_income);
  });
});
