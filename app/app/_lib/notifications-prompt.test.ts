import { describe, expect, it } from "vitest";
import { finishNotifyPrompt, isAndroid, notificationOffer, notifyPromptHidden, prefsNeedingPhone, snoozeNotifyPrompt } from "./notifications-prompt";

const base = { ready: true, support: "ready", permission: "default", subscribed: false, hidden: false } as const;

describe("notificationOffer", () => {
  it("offers to turn notifications on when the phone can and has not", () => {
    expect(notificationOffer(base)).toBe("enable");
    expect(notificationOffer({ ...base, permission: "granted" })).toBe("enable"); // allowed but not subscribed yet
  });

  it("tells an iPhone to add the app to the home screen first", () => {
    expect(notificationOffer({ ...base, support: "install-first" })).toBe("install");
  });

  it("says nothing when it is no use: already on, blocked, snoozed, not looked at yet, or unsupported", () => {
    expect(notificationOffer({ ...base, subscribed: true })).toBeNull();
    expect(notificationOffer({ ...base, permission: "denied" })).toBeNull();
    expect(notificationOffer({ ...base, hidden: true })).toBeNull();
    expect(notificationOffer({ ...base, ready: false })).toBeNull();
    for (const support of ["unsupported", "unavailable", "not-configured"] as const) expect(notificationOffer({ ...base, support })).toBeNull();
  });
});

describe("prefsNeedingPhone", () => {
  const kinds = [
    { type: "DAILY_REMINDER", enabled: true, channels: ["PUSH", "IN_APP"] },
    { type: "OVERSPENDING_ALERT", enabled: true, channels: ["EMAIL"] },
    { type: "WEEKLY_DIGEST", enabled: false, channels: [] },
  ];

  it("picks the kinds that are on but do not yet go to the phone, and leaves a kind they switched off alone", () => {
    expect(prefsNeedingPhone(kinds).map((p) => p.type)).toEqual(["OVERSPENDING_ALERT"]);
  });

  it("picks nothing when everything that is on already reaches the phone", () => {
    expect(prefsNeedingPhone(kinds.filter((p) => p.type === "DAILY_REMINDER"))).toEqual([]);
  });
});

describe("the card's memory", () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  };
  it("is shown to a newcomer, snoozes for three days, and turning notifications on hides it for good", () => {
    const store = memory();
    expect(notifyPromptHidden(store)).toBe(false);
    snoozeNotifyPrompt(store, 1_000);
    expect(notifyPromptHidden(store, 1_000 + 2 * 86_400_000)).toBe(true);
    expect(notifyPromptHidden(store, 1_000 + 4 * 86_400_000)).toBe(false);
    finishNotifyPrompt(store);
    expect(notifyPromptHidden(store, Date.now() + 400 * 86_400_000)).toBe(true);
  });
});

describe("isAndroid", () => {
  it("recognises an Android browser and nothing else", () => {
    expect(isAndroid("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36")).toBe(true);
    expect(isAndroid("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15")).toBe(false);
  });
});
