import { describe, expect, it } from "vitest";
import type { DebtView } from "@/lib/offline-sync/debts";
import { nairaParam, offerFor, type DebtHint } from "./debt-hint";

const view = (id: string, name: string, leftNaira: number, status = "OPEN"): DebtView =>
  ({ debt: { id, personName: name, direction: "I_OWE" }, figures: { status, remainingKobo: leftNaira * 100 } }) as unknown as DebtView;

const hint = (intent: DebtHint["intent"], name: string, naira: number): DebtHint => ({ intent, name, amountKobo: naira * 100 });

describe("what the Add sheet offers for a debt phrase", () => {
  const debts = [view("a", "Tunde", 50_000), view("b", "Mama Nkechi", 10_000), view("c", "Old Ada", 3_000, "CLEARED")];

  it("offers a payment on the one open debt that fits, even with a near spelling", () => {
    expect(offerFor(hint("repay", "Tunde", 20_000), debts)).toEqual({ kind: "pay", debtId: "a", name: "Tunde", amountKobo: 2_000_000, leftKobo: 5_000_000 });
    expect(offerFor(hint("repay", "Tund", 5_000), debts)).toMatchObject({ kind: "pay", debtId: "a" });
    expect(offerFor(hint("repay", "Nkechi", 2_000), debts)).toMatchObject({ kind: "pay", debtId: "b" });
  });

  it("offers nothing for a payment to a name that is not an open debt, so paying rent is not nagged", () => {
    expect(offerFor(hint("repay", "Rent", 50_000), debts)).toBeNull();
    expect(offerFor(hint("repay", "Ada", 3_000), debts)).toBeNull(); // her debt is cleared
  });

  it("asks which debt when two fit", () => {
    const two = [view("a", "Tunde Ade", 1_000), view("b", "Tunde Bello", 2_000)];
    expect(offerFor(hint("repay", "Tunde", 500), two)).toEqual({ kind: "pay-pick", amountKobo: 50_000 });
  });

  it("offers a new debt for an unknown name, and only a reminder for a name already open", () => {
    expect(offerFor(hint("owe", "Chidi", 5_000), debts)).toEqual({ kind: "new", name: "Chidi", amountKobo: 500_000 });
    expect(offerFor(hint("borrowed", "Chidi", 5_000), debts)).toMatchObject({ kind: "new" });
    expect(offerFor(hint("owe", "Tunde", 50_000), debts)).toMatchObject({ kind: "exists", debtId: "a", leftKobo: 5_000_000 });
  });

  it("writes an amount the amount box can read", () => {
    expect(nairaParam(2_000_000)).toBe("20000");
    expect(nairaParam(250_050)).toBe("2500.50");
  });
});
