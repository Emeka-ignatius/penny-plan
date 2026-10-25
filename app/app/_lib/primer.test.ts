import { describe, expect, it } from "vitest";
import { IMPORTANT_KIND, installOffer, installPromptHidden, planChoice, snoozeInstallPrompt, emailsAll, planEmail } from "./primer";

describe("installOffer", () => {
  const base = { installed: false, canPrompt: false, isIOS: false, hidden: false };

  it("uses the browser's own install dialog when it has one", () => {
    expect(installOffer({ ...base, canPrompt: true })).toBe("prompt");
  });

  it("shows an iPhone the Share-menu steps, since it has no dialog", () => {
    expect(installOffer({ ...base, isIOS: true })).toBe("ios");
  });

  it("prefers the dialog over the steps when both could apply", () => {
    expect(installOffer({ ...base, canPrompt: true, isIOS: true })).toBe("prompt");
  });

  it("says nothing when it is already installed, was waved away lately, or the browser cannot install", () => {
    expect(installOffer({ ...base, canPrompt: true, installed: true })).toBeNull();
    expect(installOffer({ ...base, canPrompt: true, hidden: true })).toBeNull();
    expect(installOffer(base)).toBeNull();
  });
});

describe("the install card's memory", () => {
  it("snoozes for a week", () => {
    const data = new Map<string, string>();
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
    snoozeInstallPrompt(store, 1_000);
    expect(installPromptHidden(store, 1_000 + 6 * 86_400_000)).toBe(true);
    expect(installPromptHidden(store, 1_000 + 8 * 86_400_000)).toBe(false);
  });
});

describe("planChoice", () => {
  const fresh = [
    { type: "DAILY_REMINDER", enabled: true, channels: ["PUSH", "IN_APP"] },
    { type: "OVERSPENDING_ALERT", enabled: true, channels: ["PUSH", "IN_APP"] },
    { type: "WEEKLY_DIGEST", enabled: true, channels: ["IN_APP"] },
  ] as const;

  it('"Enable notifications" changes nothing for someone who already has everything on and sent to the phone, except the weekly summary', () => {
    const plan = planChoice("all", fresh);
    expect(plan).toEqual([{ type: "WEEKLY_DIGEST", changes: { channels: ["IN_APP", "PUSH"] } }]);
  });

  it('"Enable notifications" turns every kind on and sends it to the phone, keeping the other channels', () => {
    const plan = planChoice("all", [
      { type: "DAILY_REMINDER", enabled: false, channels: ["EMAIL"] },
      { type: "OVERSPENDING_ALERT", enabled: true, channels: ["EMAIL"] },
      { type: "WEEKLY_DIGEST", enabled: false, channels: [] },
    ]);
    expect(plan).toEqual([
      { type: "DAILY_REMINDER", changes: { enabled: true, channels: ["EMAIL", "PUSH"] } },
      { type: "OVERSPENDING_ALERT", changes: { channels: ["EMAIL", "PUSH"] } },
      { type: "WEEKLY_DIGEST", changes: { enabled: true, channels: ["PUSH"] } },
    ]);
  });

  it('"Only important" keeps just the budget warnings, on the phone, and switches the others off without touching their channels', () => {
    const plan = planChoice("important", fresh);
    expect(plan).toEqual([
      { type: "DAILY_REMINDER", changes: { enabled: false } },
      { type: "WEEKLY_DIGEST", changes: { enabled: false } },
    ]);
    expect(IMPORTANT_KIND).toBe("OVERSPENDING_ALERT");
  });

  it('"Only important" also turns the budget warnings on and onto the phone if they were off', () => {
    const plan = planChoice("important", [{ type: "OVERSPENDING_ALERT", enabled: false, channels: ["IN_APP"] }]);
    expect(plan).toEqual([{ type: "OVERSPENDING_ALERT", changes: { enabled: true, channels: ["IN_APP", "PUSH"] } }]);
  });

  it("makes no change at all when there is nothing to change", () => {
    expect(planChoice("important", [{ type: "OVERSPENDING_ALERT", enabled: true, channels: ["PUSH"] }, { type: "DAILY_REMINDER", enabled: false, channels: ["PUSH"] }])).toEqual([]);
  });
});

describe("planEmail", () => {
  const kinds = [
    { type: "DAILY_REMINDER", enabled: true, channels: ["PUSH", "IN_APP"] },
    { type: "OVERSPENDING_ALERT", enabled: true, channels: ["PUSH", "EMAIL"] },
    { type: "WEEKLY_DIGEST", enabled: false, channels: ["PUSH"] },
  ] as const;

  it("adds email to each reminder that is on and lacks it, and leaves a switched-off one alone", () => {
    expect(planEmail(true, kinds)).toEqual([{ type: "DAILY_REMINDER", changes: { channels: ["PUSH", "IN_APP", "EMAIL"] } }]);
  });

  it("takes email off the reminders that have it, and keeps the other channels", () => {
    expect(planEmail(false, kinds)).toEqual([{ type: "OVERSPENDING_ALERT", changes: { channels: ["PUSH"] } }]);
  });

  it("knows when every reminder that is on already goes to the email", () => {
    expect(emailsAll(kinds)).toBe(false);
    expect(emailsAll([{ type: "DAILY_REMINDER", enabled: true, channels: ["EMAIL"] }, { type: "WEEKLY_DIGEST", enabled: false, channels: [] }])).toBe(true);
    expect(emailsAll([{ type: "WEEKLY_DIGEST", enabled: false, channels: [] }])).toBe(false);
  });
});
