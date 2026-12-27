import { describe, expect, it } from "vitest";
import { businessCopy as c } from "./business-copy";
import { BLAME, JARGON } from "./rules";

const lines = Object.values(c);

describe("business wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines) {
      expect(line.replace(/₦?\d[\d,.]*/g, ""), line).not.toMatch(JARGON);
      expect(line, line).not.toMatch(BLAME);
    }
  });

  it("never suggests PennyPlan holds, moves, pays or lends money", () => {
    for (const line of lines) expect(line, line).not.toMatch(/\b(deposit|send money|fund your|balance in pennyplan|we will pay|we pay|loan|lend|wallet|account balance)\b/i);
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
  it("uses the owner's capital words, and says taking money out is also money received", () => {
    expect(c.hintCapital).toBe("Capital is your own money you put into the business. It isn't profit.");
    expect(c.hintTakenOut).toMatch(/also added to your own money/i);
    expect(c.savedTakenOut).toMatch(/money you received/i);
  });

  it("names all ten cost categories, and never calls the tab a withdraw button", () => {
    for (const key of ["Stock", "Packaging", "Transport", "Rent", "Staff", "Utilities", "Equipment", "Marketing", "Fees", "Other"]) expect(c[`category${key}` as keyof typeof c], key).toBeTruthy();
    expect(c.tabTakenOut).toBe("Taken out");
    for (const line of lines) expect(line, line).not.toMatch(/\bwithdraw\b/i); // "withdrawal" is fine; PennyPlan holds no money to withdraw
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
