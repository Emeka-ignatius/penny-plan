import { describe, expect, it } from "vitest";
import { BUSINESS_SELLS, SELLS_NAME } from "@/lib/business/business-sells";
import { businessCopy as c } from "./business-copy";
import { BLAME, JARGON } from "./rules";

/** Every line, as a person reads it: plain words, the items of a list, and each function filled in with a sample. */
const linesOf = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : typeof value === "function"
      ? [String((value as (...a: string[]) => unknown)("Ike's Kitchen", "₦5,000"))]
      : value && typeof value === "object"
        ? Object.values(value).flatMap(linesOf)
        : [];
const lines = linesOf(c);

describe("business wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines) {
      expect(line.replace(/₦?\d[\d,.]*/g, ""), line).not.toMatch(JARGON);
      expect(line, line).not.toMatch(BLAME);
    }
  });

  it("never suggests PennyPlan holds, moves, pays or lends money", () => {
    // "Family loan" (where money put in came from, B1-AddCapital) is the person's own record, not PennyPlan lending
    const own = linesOf(c.sources);
    for (const line of lines.filter((l) => !own.includes(l))) expect(line, line).not.toMatch(/\b(deposit|send money|fund your|balance in pennyplan|we will pay|we pay|loan|lend|wallet|account balance)\b/i);
  });

  it("calls the cash an estimate worked out from what was logged, never a balance", () => {
    expect(c.cashHint).toMatch(/worked out from what you log/i);
    expect(c.cashHint).toMatch(/isn't a bank balance/i);
  });

  it("uses the owner's words for turning it off, and says the entries are kept", () => {
    expect(c.turnedOffNote).toBe("Business screens are hidden. Your business entries are kept, and come back when you turn it on.");
  });

  it("says plainly that PennyPlan only keeps the record", () => {
    expect(c.intro).toMatch(/only keeps the record/i);
  });

  it("says the personal side of a withdrawal follows the withdrawal", () => {
    expect(c.twinBody).toMatch(/counts as money you received/i);
    expect(c.twinBody).toMatch(/change or delete the withdrawal/i);
  });
  it("uses the app's words for money put in and taken out (owner, 29 Dec 2026): not profit, and also money received", () => {
    expect(c.tabCapital).toBe("Put in");
    expect(c.putInLead).toBe("This is not profit.");
    expect(c.drawAlsoTitle).toMatch(/personal side/i);
    expect(c.savedTakenOut).toMatch(/money you received/i);
  });

  it("names all eighteen cost categories, and never calls the tab a withdraw button", () => {
    for (const key of ["Stock", "Packaging", "Transport", "Rent", "Staff", "Utilities", "Equipment", "Marketing", "Fees", "Other", "Delivery", "Electricity", "DataAirtime", "Repairs", "Supplies", "Water", "Levies", "Spoilage"]) expect(c[`category${key}` as keyof typeof c], key).toBeTruthy();
    expect(c.categoryUtilities).toBe("Gas & fuel");
    expect([c.categoryDelivery, c.categoryElectricity, c.categoryDataAirtime, c.categoryLevies]).toEqual(["Delivery & dispatch", "Light & power", "Data & airtime", "Levies & tax"]);
    expect(c.cogsBody).toMatch(/spoilt/i); // spoilage is a cost of goods (owner, 29 Dec 2026)
    expect(c.categoryOther).toBe("Other");
    expect(c.tabTakenOut).toBe("Took out");
    for (const line of lines) expect(line, line).not.toMatch(/\bwithdraw\b/i); // "withdrawal" is fine; PennyPlan holds no money to withdraw
  });
});

describe("what a business sells", () => {
  it("names every choice the API knows, in the artboard's words", () => {
    for (const v of BUSINESS_SELLS) expect(c.sellsNames[v]).toBe(SELLS_NAME[v]);
  });
});

describe("one save button per kind", () => {
  it("says what it saves", () => {
    expect([c.saveSale, c.saveCost, c.savePutIn, c.saveTookOut]).toEqual(["Save sale", "Save cost", "Save money put in", "Save money taken out"]);
    expect(c.savedToast("Sale", "₦12,500")).toBe("Sale ₦12,500 saved");
  });
});

describe("report wording", () => {
  it("says the PDF is a record of what was logged, not accounting or tax advice", () => {
    expect(c.emailNote).toMatch(/not accounting or tax advice/i);
  });
  it("never calls the cash a balance, and the report line is about sales, not money held", () => {
    for (const line of [c.rightNow, c.reportShort, c.emailQuiet]) expect(line, line).not.toMatch(/\bbalance\b/i);
  });
});
