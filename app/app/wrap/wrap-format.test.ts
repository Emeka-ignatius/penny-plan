import { describe, expect, it } from "vitest";
import { dayOfMonth, nextPeriod, nextStreakKeys, spreadTicks, templateParts, weekdayOf } from "./wrap-format";

describe("wrap format", () => {
  it("rolls the month over the year end", () => {
    expect(nextPeriod("2026-10")).toBe("2026-11");
    expect(nextPeriod("2026-12")).toBe("2027-01");
  });

  it("reads the weekday and day of a plain date", () => {
    expect(weekdayOf("2026-10-25")).toBe("Sunday");
    expect(dayOfMonth("2026-10-05")).toBe(5);
  });

  it("names the next streak milestones ahead of the best run", () => {
    expect(nextStreakKeys(13)).toEqual(["STREAK_14", "STREAK_30"]);
    expect(nextStreakKeys(0)).toEqual(["STREAK_3", "STREAK_7"]);
    expect(nextStreakKeys(400)).toEqual([]);
  });

  it("ticks exactly the logged days, spread across the month, never more than there are squares", () => {
    const ticks = spreadTicks(7, 31);
    expect(ticks.size).toBe(7);
    expect([...ticks].every((i) => i >= 0 && i < 31)).toBe(true);
    expect(spreadTicks(40, 31).size).toBe(31);
    expect(spreadTicks(0, 31).size).toBe(0);
  });

  it("cuts a line at its blanks", () => {
    expect(templateParts("You showed up on {n} of {days} days")).toEqual([{ text: "You showed up on " }, { blank: "n" }, { text: " of " }, { blank: "days" }, { text: " days" }]);
    expect(templateParts("No blanks")).toEqual([{ text: "No blanks" }]);
  });
});
