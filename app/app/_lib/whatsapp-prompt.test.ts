import { describe, expect, it } from "vitest";
import { finishWhatsappPrompt, showWhatsappCard, snoozeWhatsappPrompt, whatsappPromptHidden } from "./whatsapp-prompt";

describe("showWhatsappCard", () => {
  const base = { available: true, linked: false, hidden: false };

  it("shows when WhatsApp is switched on, nothing is linked and it has not been waved away", () => {
    expect(showWhatsappCard(base)).toBe(true);
  });

  it("stays away when WhatsApp is not switched on for this copy, a number is already linked, or it was waved away", () => {
    expect(showWhatsappCard({ ...base, available: false })).toBe(false);
    expect(showWhatsappCard({ ...base, linked: true })).toBe(false);
    expect(showWhatsappCard({ ...base, hidden: true })).toBe(false);
  });
});

describe("the card's memory", () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  };

  it("hides for two weeks after Not now or Set it up, and for good once a number is linked", () => {
    const store = memory();
    expect(whatsappPromptHidden(store)).toBe(false);
    snoozeWhatsappPrompt(store, 1_000);
    expect(whatsappPromptHidden(store, 1_000 + 13 * 86_400_000)).toBe(true);
    expect(whatsappPromptHidden(store, 1_000 + 15 * 86_400_000)).toBe(false);
    finishWhatsappPrompt(store);
    expect(whatsappPromptHidden(store, Date.now() + 400 * 86_400_000)).toBe(true);
  });
});
