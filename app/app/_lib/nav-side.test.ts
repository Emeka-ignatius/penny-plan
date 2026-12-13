import { describe, expect, it } from "vitest";
import { isNavActive, navSide } from "./nav-side";

describe("which navigation shows", () => {
  it.each(["/app/business", "/app/business/activity", "/app/business/report"])("business screens (%s) show the business one", (path) => {
    expect(navSide(path, "personal", "on")).toBe("business");
  });
  it.each(["/app", "/app/activity", "/app/insights", "/app/budgets", "/app/budgets/debts"])("personal screens (%s) show the personal one, whatever came before", (path) => {
    expect(navSide(path, "business", "on")).toBe("personal");
  });
  it("Settings keeps the side you came from", () => {
    expect(navSide("/app/settings", "business", "on")).toBe("business");
    expect(navSide("/app/settings/business", "business", "on")).toBe("business");
    expect(navSide("/app/settings", "personal", "on")).toBe("personal");
  });
  it("a turned off or missing business has no side of its own", () => {
    for (const status of ["off", "paused"] as const) {
      expect(navSide("/app/business", "business", status)).toBe("personal");
      expect(navSide("/app/settings", "business", status)).toBe("personal");
    }
  });
  it("does not flash the personal bar while a business screen is loading", () => {
    expect(navSide("/app/business", "personal", "loading")).toBe("business");
  });
  it("a section's home is lit only on itself", () => {
    expect(isNavActive("/app/business", "/app/business")).toBe(true);
    expect(isNavActive("/app/business/activity", "/app/business")).toBe(false);
    expect(isNavActive("/app/business/activity", "/app/business/activity")).toBe(true);
    expect(isNavActive("/app/activity", "/app")).toBe(false);
    expect(isNavActive("/app/budgets/debts", "/app/budgets")).toBe(true);
  });
});
