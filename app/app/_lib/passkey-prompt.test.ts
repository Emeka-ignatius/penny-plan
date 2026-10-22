import { describe, expect, it } from "vitest";
import { finishPrompt, promptHidden, snoozePrompt } from "./passkey-prompt";

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};
const DAY = 24 * 60 * 60 * 1000;

describe("passkey prompt memory", () => {
  it("shows the card to someone who has never seen it", () => {
    expect(promptHidden(memory())).toBe(false);
  });

  it("'Not now' hides it for two weeks, then it may come back", () => {
    const store = memory();
    snoozePrompt(store, 1_000);
    expect(promptHidden(store, 1_000 + 13 * DAY)).toBe(true);
    expect(promptHidden(store, 1_000 + 15 * DAY)).toBe(false);
  });

  it("a saved passkey hides it for good", () => {
    const store = memory();
    finishPrompt(store);
    expect(promptHidden(store, Date.now() + 400 * DAY)).toBe(true);
  });

  it("survives damaged or blocked storage without throwing", () => {
    const damaged = { getItem: () => "{not json", setItem: () => undefined };
    expect(promptHidden(damaged)).toBe(false);
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(promptHidden(blocked)).toBe(false);
    expect(() => snoozePrompt(blocked)).not.toThrow();
    expect(() => finishPrompt(blocked)).not.toThrow();
  });
});
