import { describe, expect, it } from "vitest";
import { debtsCopy as c } from "./debts-copy";
import { BLAME, JARGON } from "./rules";

/** Every line a person can read, with sample amounts and names filled in. */
function lines(): string[] {
  const out: string[] = [];
  const visit = (value: unknown) => {
    if (typeof value === "string") out.push(value);
    else if (typeof value === "function") {
      const fn = value as (...a: unknown[]) => string;
      const arity = fn.length;
      for (const args of [Array(arity).fill("Tunde"), Array(arity).fill(1), Array(arity).fill(5), Array(arity).fill("₦30,000")]) out.push(fn(...args));
    } else if (value && typeof value === "object") Object.values(value).forEach(visit);
  };
  visit(c);
  return out;
}

describe("debt wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines()) {
      expect(line, line).not.toMatch(JARGON);
      expect(line, line).not.toMatch(BLAME);
    }
  });

  it("never shames: it talks about clearing and what is left, not about being in debt", () => {
    for (const line of lines()) {
      expect(line, line).not.toMatch(/\b(in debt|overdue|late|default|defaulter|debtor|delinquent|behind|arrears|you must|you should|owing you|penalty|trouble|danger|warning)\b/i);
    }
  });

  it("never suggests PennyPlan holds, moves, pays or collects money, or contacts anyone", () => {
    for (const line of lines()) expect(line, line).not.toMatch(/\b(deposit|withdraw|send money|fund your|balance in pennyplan|we will pay|we pay|remind them|contact them|message them|collect from|loan|lend|borrow from us)\b/i);
  });

  it("says plainly that it only keeps the record", () => {
    expect(c.recordOnly).toMatch(/only keeps the record/i);
    expect(c.recordOnly).toMatch(/money stays between you and them/i);
  });

  it("says that borrowing is not spending, so nobody expects an entry from it", () => {
    expect(c.borrowNotIncome).toMatch(/does not change what you spent/i);
  });

  it("reads right for one and for many", () => {
    expect(c.peopleCount(1)).toBe("1 person");
    expect(c.peopleCount(4)).toBe("4 people");
    expect(c.dueIn(1)).toBe("Due in 1 day");
    expect(c.dueIn(5)).toBe("Due in 5 days");
  });

  it("shows the amounts the way the spec words them", () => {
    expect(c.rowLeft("₦30,000", "₦50,000")).toBe("₦30,000 left of ₦50,000");
    expect(c.overpay("₦15,000")).toBe("Only ₦15,000 left. Record ₦15,000?");
    expect(c.cleared("Tunde", "₦50,000")).toBe("Tunde: cleared. ₦50,000 paid back.");
    expect(c.homeLine("₦340,000")).toBe("Debts: ₦340,000 left");
    expect(c.forgiveBody("₦30,000")).toBe("₦30,000 will be marked as forgiven, not paid.");
  });

  it("keeps buttons and titles short enough for a small phone", () => {
    for (const label of [c.add, c.pay, c.savePayment, c.saveDebt, c.borrowedMore, c.forgive, c.deleteDebt, c.deleteKeep, c.deleteRemove, c.forgiveYes, c.existsAdd, c.existsSeparate, c.reopen]) {
      expect(label.length, label).toBeLessThanOrEqual(26);
    }
    expect(c.title.length).toBeLessThanOrEqual(24);
    expect(c.sectionTitle.length).toBeLessThanOrEqual(24);
  });
});
