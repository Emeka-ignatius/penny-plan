import { describe, expect, it } from "vitest";
import { isShareToken, sharedWords } from "./shared-wrap";

describe("shared wrap", () => {
  it("only trusts a 22-character URL-safe link", () => {
    expect(isShareToken("Zk3l0u2b7X1c9Vq8Hn4T_w")).toBe(true);
    expect(isShareToken("short")).toBe(false);
    expect(isShareToken("../../etc/passwd/xxxxxx")).toBe(false);
    expect(isShareToken("A".repeat(23))).toBe(false);
  });

  it("words the page from counts only, from nobody in particular", () => {
    const w = sharedWords({ period: "2026-10", daysLogged: 7, daysInMonth: 31, bestStreak: 13, milestones: 2 });
    expect(w.title).toBe("Someone showed up on 7 of 31 days in October");
    expect(w.streak).toBe("13 days in a row");
    expect(w.milestones).toBe("2 milestones");
  });

  it("leaves out a streak or milestones that are not worth a line", () => {
    const w = sharedWords({ period: "2026-10", daysLogged: 5, daysInMonth: 31, bestStreak: 1, milestones: 0 });
    expect(w.streak).toBeNull();
    expect(w.milestones).toBeNull();
    expect(sharedWords({ period: "2026-10", daysLogged: 5, daysInMonth: 31, bestStreak: 3, milestones: 1 }).milestones).toBe("1 milestone");
  });
});
