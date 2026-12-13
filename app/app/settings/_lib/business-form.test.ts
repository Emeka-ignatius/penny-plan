import { describe, expect, it } from "vitest";
import { checkBusinessForm, todayLocal } from "./business-form";

const TODAY = "2026-12-08";
const ok = { name: "Ike's Kitchen", startedOn: "2026-09-01", cashText: "" };

describe("the business form", () => {
  it("accepts a name and a start day, with no cash", () => {
    expect(checkBusinessForm(ok, TODAY)).toEqual({ ok: true, value: { name: "Ike's Kitchen", startedOn: "2026-09-01", openingCashKobo: null } });
  });

  it("reads the cash the way the amount boxes do, and keeps it as whole kobo", () => {
    for (const [typed, kobo] of [["50000", 5_000_000], ["₦50,000", 5_000_000], ["50k", 5_000_000], ["1.5m", 150_000_000]] as const) {
      expect(checkBusinessForm({ ...ok, cashText: typed }, TODAY)).toMatchObject({ ok: true, value: { openingCashKobo: kobo } });
    }
  });

  it("tidies the name's spaces", () => {
    expect(checkBusinessForm({ ...ok, name: "  Ike's   Kitchen " }, TODAY)).toMatchObject({ ok: true, value: { name: "Ike's Kitchen" } });
  });

  it("allows today as the start day, but not tomorrow", () => {
    expect(checkBusinessForm({ ...ok, startedOn: TODAY }, TODAY).ok).toBe(true);
    expect(checkBusinessForm({ ...ok, startedOn: "2026-12-09" }, TODAY)).toEqual({ ok: false, problems: { startedOn: "day-future" } });
  });

  it("names every problem at once, so nothing has to be fixed one at a time", () => {
    expect(checkBusinessForm({ name: "I", startedOn: "", cashText: "lots" }, TODAY)).toEqual({ ok: false, problems: { name: "name-short", startedOn: "day-missing", cash: "cash-unreadable" } });
    expect(checkBusinessForm({ ...ok, name: "x".repeat(41) }, TODAY)).toEqual({ ok: false, problems: { name: "name-long" } });
    expect(checkBusinessForm({ ...ok, cashText: "0" }, TODAY)).toEqual({ ok: false, problems: { cash: "cash-zero" } });
    expect(checkBusinessForm({ ...ok, cashText: "99999999999999" }, TODAY)).toEqual({ ok: false, problems: { cash: "cash-too-big" } });
  });

  it("gives the person's own calendar day, not the UTC day", () => {
    // 00:30 on 9 Dec in the phone's own time zone is still 9 Dec here, whatever UTC says
    expect(todayLocal(new Date(2026, 11, 9, 0, 30))).toBe("2026-12-09");
    expect(todayLocal(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});
