import { describe, expect, it } from "vitest";
import { sellsAskMemory, showSellsAsk } from "./sells-ask";

const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("asking an existing business what it sells", () => {
  it("asks only when the server says the business is on and has no answer", () => {
    expect(showSellsAsk({ serverAnswered: true, on: true, sells: null, hidden: false })).toBe(true);
    expect(showSellsAsk({ serverAnswered: false, on: true, sells: null, hidden: false })).toBe(false); // no signal: not known
    expect(showSellsAsk({ serverAnswered: true, on: false, sells: null, hidden: false })).toBe(false);
    expect(showSellsAsk({ serverAnswered: true, on: true, sells: "FOOD", hidden: false })).toBe(false);
  });
  it("asks once: after Not now it stays quiet, for each person on the phone", () => {
    const s = store();
    const ada = sellsAskMemory("ada");
    expect(ada.hidden(s)).toBe(false);
    ada.finish(s);
    expect(ada.hidden(s)).toBe(true);
    expect(sellsAskMemory("tunde").hidden(s)).toBe(false);
  });
});
