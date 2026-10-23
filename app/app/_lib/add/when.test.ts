import { describe, expect, it } from "vitest";
import { dayKey, isoFromWhen, pickedLabel, whenFromIso } from "./when";

// Built from local parts, so these hold in whatever time zone the tests run in.
const NOW = new Date(2026, 9, 20, 14, 45, 0); // Tue 20 Oct 2026, 2:45 pm

describe("which day a moment is", () => {
  it("knows today and yesterday", () => {
    expect(whenFromIso(new Date(2026, 9, 20, 1, 0).toISOString(), NOW)).toBe("today");
    expect(whenFromIso(new Date(2026, 9, 19, 23, 59).toISOString(), NOW)).toBe("yesterday");
  });
  it("gives a day key for anything older", () => expect(whenFromIso(new Date(2026, 9, 12, 9, 0).toISOString(), NOW)).toBe("2026-10-12"));
  it("treats nonsense as today rather than failing", () => expect(whenFromIso("not a date", NOW)).toBe("today"));
  it("works across a month boundary", () => {
    const first = new Date(2026, 10, 1, 10, 0);
    expect(whenFromIso(new Date(2026, 9, 31, 20, 0).toISOString(), first)).toBe("yesterday");
  });
});

describe("the moment that is saved", () => {
  it("today is now", () => expect(isoFromWhen("today", NOW)).toBe(NOW.toISOString()));

  it("yesterday keeps the time of day", () => {
    const at = new Date(isoFromWhen("yesterday", NOW));
    expect(dayKey(at)).toBe("2026-10-19");
    expect([at.getHours(), at.getMinutes()]).toEqual([14, 45]);
  });

  it("a picked day keeps the time of day", () => {
    const at = new Date(isoFromWhen("2026-10-12", NOW));
    expect(dayKey(at)).toBe("2026-10-12");
    expect([at.getHours(), at.getMinutes()]).toEqual([14, 45]);
  });

  it("never lands in the future", () => expect(isoFromWhen("2026-10-25", NOW)).toBe(NOW.toISOString()));
  it("treats a damaged choice as now", () => expect(isoFromWhen("2026-xx", NOW)).toBe(NOW.toISOString()));

  it("means the day it is saved, not the day the sheet was opened", () => {
    const nextDay = new Date(2026, 9, 21, 8, 0);
    expect(dayKey(new Date(isoFromWhen("today", nextDay)))).toBe("2026-10-21");
  });
});

describe("the label for a picked day", () => it("is short and plain", () => expect(pickedLabel("2026-10-12")).toBe("12 Oct")));
