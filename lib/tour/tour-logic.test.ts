import { describe, expect, it } from "vitest";
import { clearDeviceSeen, isTourSeen, needsSync, padBox, placeCard, readDeviceSeen, rememberSeenOnDevice, tourForPath, unionSeen } from "./tour-logic";

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};

describe("tourForPath", () => {
  it("has a tour for Home, Activity, Budgets and the Business home, and for nothing else", () => {
    expect(tourForPath("/app/business")).toBe("business");
    expect(tourForPath("/app/business/report")).toBeNull();
    expect(tourForPath("/app")).toBe("home");
    expect(tourForPath("/app/")).toBe("home");
    expect(tourForPath("/app/activity")).toBe("activity");
    expect(tourForPath("/app/budgets")).toBe("budgets");
    for (const other of ["/app/insights", "/app/settings", "/app/onboarding", "/", "/sign-in", "/app/activity/extra"]) expect(tourForPath(other)).toBeNull();
  });
});

describe("what has been seen", () => {
  it("counts a tour as seen if the account OR this phone says so", () => {
    expect(isTourSeen("home", ["home"], [])).toBe(true);
    expect(isTourSeen("home", [], ["home"])).toBe(true);
    expect(isTourSeen("home", undefined, null)).toBe(false);
    expect(isTourSeen("budgets", ["home"], ["activity"])).toBe(false);
  });

  it("joins lists without repeats", () => {
    expect(unionSeen(["home"], ["home", "budgets"], undefined, null)).toEqual(["home", "budgets"]);
  });

  it("tells when the account is missing something this phone knows", () => {
    expect(needsSync(["home"], ["home"])).toBe(false);
    expect(needsSync([], ["home"])).toBe(true);
    expect(needsSync(undefined, ["activity"])).toBe(true);
    expect(needsSync(["home", "budgets"], [])).toBe(false); // the account knowing MORE than this phone is fine
  });
});

describe("this phone's copy", () => {
  it("is kept per person", () => {
    const store = memory();
    rememberSeenOnDevice(store, "ada", ["home"]);
    expect(readDeviceSeen(store, "ada")).toEqual(["home"]);
    expect(readDeviceSeen(store, "tunde")).toEqual([]);
    clearDeviceSeen(store, "ada");
    expect(readDeviceSeen(store, "ada")).toEqual([]);
  });

  it("shrugs off damaged or blocked storage", () => {
    expect(readDeviceSeen({ getItem: () => "{not json", setItem: () => undefined, removeItem: () => undefined }, "ada")).toEqual([]);
    expect(readDeviceSeen({ getItem: () => '{"a":1}', setItem: () => undefined, removeItem: () => undefined }, "ada")).toEqual([]);
    expect(readDeviceSeen({ getItem: () => '[1,"home",null]', setItem: () => undefined, removeItem: () => undefined }, "ada")).toEqual(["home"]);
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(readDeviceSeen(blocked, "ada")).toEqual([]);
    expect(() => rememberSeenOnDevice(blocked, "ada", ["home"])).not.toThrow();
    expect(() => clearDeviceSeen(blocked, "ada")).not.toThrow();
  });
});

describe("placeCard", () => {
  const viewport = { width: 390, height: 800 };
  const card = { width: 320, height: 180 };

  it("goes below the target when there is room", () => {
    const placed = placeCard({ top: 100, left: 20, width: 350, height: 120 }, viewport, card);
    expect(placed.side).toBe("below");
    expect(placed.top).toBe(100 + 120 + 14);
  });

  it("goes above when the target is near the bottom (the phone's navigation bar)", () => {
    const placed = placeCard({ top: 730, left: 0, width: 390, height: 70 }, viewport, card);
    expect(placed.side).toBe("above");
    expect(placed.top + card.height).toBeLessThanOrEqual(730);
  });

  it("goes beside a tall target such as the desktop sidebar", () => {
    const placed = placeCard({ top: 150, left: 0, width: 240, height: 640 }, { width: 1280, height: 800 }, card);
    expect(placed.side).toBe("right");
    expect(placed.left).toBe(240 + 14);
  });

  it("is pinned to the bottom when nothing else fits, and is always on screen", () => {
    const placed = placeCard({ top: 0, left: 0, width: 390, height: 800 }, viewport, card);
    expect(placed.side).toBe("over");
    expect(placed.top + card.height).toBeLessThanOrEqual(800);
  });

  it("never runs off the left or right edge", () => {
    for (const left of [0, 30, 350]) {
      const placed = placeCard({ top: 100, left, width: 40, height: 40 }, viewport, card);
      expect(placed.left).toBeGreaterThanOrEqual(16);
      expect(placed.left + card.width).toBeLessThanOrEqual(viewport.width - 16);
    }
  });

  it("pads a box on every side", () => {
    expect(padBox({ top: 10, left: 10, width: 100, height: 50 }, 8)).toEqual({ top: 2, left: 2, width: 116, height: 66 });
  });
});
