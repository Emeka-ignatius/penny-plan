import { describe, expect, it } from "vitest";
import { debtsCopy } from "@/lib/messages/debts-copy";
import { DebtInputError, type DebtProblem } from "@/lib/offline-sync/debts";
import type { HomeCopy } from "@/lib/messages/copy";
import { BLAME, JARGON } from "@/lib/messages/rules";
import { amountProblemText, debtProblemText } from "./debt-problems";

const app = { noAmount: "Add an amount", amountUnreadable: "We couldn't read that amount.", amountZero: "The amount needs to be more than ₦0.", amountTooBig: "That amount is too large for us to keep. Please check it." } as unknown as HomeCopy;

describe("saying what went wrong, in words", () => {
  it.each<[DebtProblem, string]>([
    ["name", debtsCopy.problems.name],
    ["tooMany", debtsCopy.problems.tooMany],
    ["tooBig", debtsCopy.problems.tooBig],
    ["gone", debtsCopy.problems.gone],
    ["date", debtsCopy.problems.date],
    ["amount", app.amountUnreadable],
  ])("a %s problem becomes a plain sentence", (problem, expected) => {
    expect(debtProblemText(new DebtInputError("technical text that must never reach the screen", problem), debtsCopy, app)).toBe(expected);
  });

  it("never shows the technical message, and every sentence passes the jargon and blame rules", () => {
    for (const problem of ["name", "tooMany", "tooBig", "gone", "date", "amount"] as const) {
      const text = debtProblemText(new DebtInputError("kobo status 409", problem), debtsCopy, app)!;
      expect(text).not.toMatch(/kobo|409/);
      expect(text).not.toMatch(JARGON);
      expect(text).not.toMatch(BLAME);
    }
  });

  it("leaves anything that is not one of ours to the usual friendly error", () => {
    expect(debtProblemText(new Error("boom"), debtsCopy, app)).toBeNull();
    expect(debtProblemText("nope", debtsCopy, app)).toBeNull();
  });

  it("explains an unreadable amount the way the rest of the app does", () => {
    expect(amountProblemText("empty", app)).toBe("Add an amount");
    expect(amountProblemText("zero", app)).toBe("The amount needs to be more than ₦0.");
    expect(amountProblemText("too-big", app)).toBe("That amount is too large for us to keep. Please check it.");
    expect(amountProblemText("unreadable", app)).toBe("We couldn't read that amount.");
  });
});
