import { describe, expect, it } from "vitest";
import type { CategoryInfo } from "@/lib/queries/categories";
import { suggestedCategories } from "./suggested-categories";

const cat = (id: string, kind: "EXPENSE" | "INCOME" = "EXPENSE", parentId: string | null = null): CategoryInfo => ({ id, name: id, kind, parentId });
const LIST = [cat("airtime"), cat("transport"), cat("bus", "EXPENSE", "transport"), cat("food"), cat("rent"), cat("health"), cat("school"), cat("utilities"), cat("other"), cat("salary", "INCOME"), cat("sales", "INCOME")];
const e = (categoryId: string | null, over: Partial<{ type: "EXPENSE" | "INCOME"; deleted: boolean }> = {}) => ({ categoryId, type: "EXPENSE" as const, deleted: false, ...over });

describe("category tiles", () => {
  it("starts with the usual main categories when there is no history", () => {
    expect(suggestedCategories([], LIST, "EXPENSE").map((c) => c.id)).toEqual(["airtime", "transport", "food", "rent", "health", "school", "utilities"]);
  });

  it("puts the most used first, then fills with the usual ones, with no repeats", () => {
    const entries = [e("food"), e("food"), e("food"), e("bus"), e("bus"), e("rent")];
    expect(suggestedCategories(entries, LIST, "EXPENSE", 5).map((c) => c.id)).toEqual(["food", "bus", "rent", "airtime", "transport"]);
  });

  it("does not count deleted entries or the other kind of entry", () => {
    const entries = [e("health", { deleted: true }), e("health", { deleted: true }), e("salary", { type: "INCOME" }), e("food")];
    expect(suggestedCategories(entries, LIST, "EXPENSE", 2).map((c) => c.id)).toEqual(["food", "airtime"]);
  });

  it("ignores categories it does not know (removed or another person's)", () => {
    expect(suggestedCategories([e("gone"), e("gone")], LIST, "EXPENSE", 1).map((c) => c.id)).toEqual(["airtime"]);
  });

  it("shows money-in categories when the person is recording money received", () => {
    expect(suggestedCategories([], LIST, "INCOME").map((c) => c.id)).toEqual(["salary", "sales"]);
  });

  it("copes with nothing loaded yet", () => expect(suggestedCategories([], [], "EXPENSE")).toEqual([]));
});
