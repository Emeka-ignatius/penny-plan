import { describe, expect, it } from "vitest";
import type { Lang } from "./messages";
import { BLAME, JARGON } from "./rules";
import { settingsCopy } from "./settings-copy";

/** Every line, including the ones that take a name, a count or a date, tried with a few sample values. */
const strings = (lang: Lang): string[] => {
  const out: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") out.push(value);
    else if (typeof value === "function") {
      for (const args of [["OPay"], [0], [1], [3], [2, 3], ["DELETE MY ACCOUNT"], ["20 Oct 2026"], ["Lagos"]]) {
        try {
          const r = (value as (...x: unknown[]) => unknown)(...args);
          if (typeof r === "string" && !/undefined|NaN/.test(r)) out.push(r);
        } catch {
          // this sample does not fit this line
        }
      }
    } else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(settingsCopy(lang));
  return out;
};

describe.each(["EN", "PCM"] as Lang[])("settings wording (%s)", (lang) => {
  it("never shows technical words or blames", () => {
    for (const s of strings(lang)) {
      expect(s).not.toMatch(JARGON);
      expect(s).not.toMatch(BLAME);
    }
  });
});

describe("lines that take a count", () => {
  const c = settingsCopy("EN");
  it("reads naturally for one and for many", () => {
    expect(c.rowChannelsHint(0)).toBe("Add the banks, wallets and cash you use");
    expect(c.rowChannelsHint(3)).toBe("3 added");
    expect(c.rowNotificationsHint(2, 3)).toBe("2 of 3 on");
    expect(c.deleteWaiting(1)).toBe("1 entry has not been sent yet and will be removed too.");
    expect(c.deleteWaiting(4)).toBe("4 entries have not been sent yet and will be removed too.");
  });
  it("tells people exactly what to type to delete", () => expect(c.deleteTypeLabel("DELETE MY ACCOUNT")).toBe("Type DELETE MY ACCOUNT to confirm"));
});
