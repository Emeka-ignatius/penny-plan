import { describe, expect, it } from "vitest";
import type { Draft } from "../draft";
import { blankForm, formFromDraft, isFilled, withType } from "./form";

const NOW = new Date(2026, 9, 20, 14, 45);
const draft = (over: Partial<Draft> = {}): Draft => ({ captureId: "cap_1", amountText: "4500", type: "EXPENSE", categoryId: "cat_food", categoryName: "Food", accountId: null, occurredAt: NOW.toISOString(), note: "rice", counterparty: null, confidence: 0.9, reasons: [], offline: false, uncertain: false, transcript: null, ...over });

describe("the Add card", () => {
  it("starts empty, as spending, for today", () => {
    expect(blankForm()).toMatchObject({ type: "EXPENSE", amountText: "", categoryId: null, when: "today", note: "" });
    expect(isFilled(blankForm())).toBe(false);
  });

  it("is filled by a reading of words, keeping what the reader found", () => {
    const f = formFromDraft(draft(), NOW);
    expect(f).toMatchObject({ amountText: "4500", categoryId: "cat_food", when: "today", captureId: "cap_1", note: "rice" });
    expect(isFilled(f)).toBe(true);
  });

  it("turns a day the reader found into yesterday or a picked day", () => {
    expect(formFromDraft(draft({ occurredAt: new Date(2026, 9, 19, 9, 0).toISOString() }), NOW).when).toBe("yesterday");
    expect(formFromDraft(draft({ occurredAt: new Date(2026, 9, 12, 9, 0).toISOString() }), NOW).when).toBe("2026-10-12");
  });

  it("counts a note or a category as something worth keeping", () => {
    expect(isFilled({ ...blankForm(), note: "  " })).toBe(false);
    expect(isFilled({ ...blankForm(), note: "bus" })).toBe(true);
    expect(isFilled({ ...blankForm(), categoryId: "cat_food" })).toBe(true);
  });

  it("keeps the category only when it fits the kind just chosen", () => {
    const kindOf = (id: string) => (id === "cat_salary" ? ("INCOME" as const) : ("EXPENSE" as const));
    const f = { ...blankForm(), categoryId: "cat_food" };
    expect(withType(f, "EXPENSE", kindOf).categoryId).toBe("cat_food");
    expect(withType(f, "INCOME", kindOf).categoryId).toBeNull();
    expect(withType({ ...f, categoryId: "cat_salary" }, "INCOME", kindOf).categoryId).toBe("cat_salary");
  });
});
