import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FAQ_GROUPS } from "@/lib/faq";
import { BLAME, JARGON } from "@/lib/messages/rules";

const policy = readFileSync("docs/v2/PennyPlan Privacy Policy.md", "utf8");
const terms = readFileSync("docs/v2/PennyPlan Terms of Service.md", "utf8");
const business = FAQ_GROUPS.find((g) => g.title === "Business mode");

describe("what the privacy policy says about Business mode", () => {
  it("lists what is kept for a business, and that it is kept when the business is turned off", () => {
    expect(policy).toMatch(/Your business, if you turn Business mode on:\*\* its name, the day it started/);
    expect(policy).toMatch(/cash it had to begin with/);
    expect(policy).toMatch(/whether it is a business one/);
    expect(policy).toMatch(/we keep all of this and only hide the business screens/);
  });

  it("says why, with the legal basis, and that money taken out also shows as money received", () => {
    expect(policy).toMatch(/To show your business numbers, and to make your business statement\.[^\n]*\(Contract\)/);
    expect(policy).toMatch(/we also add it to your own diary as money you received/);
  });

  it("says the business statement rides in the monthly email, and that deleting the account removes the business", () => {
    expect(policy).toMatch(/business statement is attached to the same email/);
    expect(policy).toMatch(/your entries, budgets, your business, settings and sign-in are removed/);
    expect(policy).toMatch(/includes your business and the business details on your entries/);
  });
});

describe("what the terms say about Business mode", () => {
  it("says business figures are a record of what was logged, not accounting or tax advice, and not a balance", () => {
    expect(terms).toMatch(/Business mode is a record of what you logged, not accounting or tax advice/);
    expect(terms).toMatch(/not your real cash or bank balance/);
  });

  it("says the figures are only as accurate as what is logged", () => {
    expect(terms).toMatch(/including your business figures, are only as complete and accurate as what you log/);
  });
});

describe("the Business mode answers on the FAQ page", () => {
  const items = business?.items ?? [];

  it("exists and answers the questions people will ask", () => {
    expect(items.length).toBeGreaterThanOrEqual(6);
    expect(items.map((f) => f.q).join("\n")).toMatch(/accounting or tax/);
  });

  it("never uses jargon or blames, and never calls the cash a balance PennyPlan holds", () => {
    for (const f of items) {
      expect(f.a, f.q).not.toMatch(JARGON);
      expect(f.a, f.q).not.toMatch(BLAME);
      expect(f.a, f.q).not.toMatch(/\b(deposit|wallet|we will pay|loan|lend)\b/i);
    }
  });

  it("says plainly the cash figure is an estimate and not a bank balance", () => {
    const cash = items.find((f) => /cash/i.test(f.q));
    expect(cash?.a).toMatch(/estimate/i);
    expect(cash?.a).toMatch(/never sees your bank/i);
  });
});
