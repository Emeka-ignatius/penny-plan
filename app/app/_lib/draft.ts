import type { components } from "@/lib/api/schema";

export type CaptureResponse = components["schemas"]["CaptureResponse"];

/** The card the person checks before saving. The same shape whether it came from typing, pasting or speaking. */
export interface Draft {
  captureId: string | null;
  amountText: string;
  type: "EXPENSE" | "INCOME";
  categoryId: string | null;
  categoryName: string | null;
  accountId: string | null;
  occurredAt: string;
  note: string;
  counterparty: string | null;
  confidence: number | null;
  reasons: string[];
  offline: boolean;
  uncertain: boolean;
  /** for a voice note: what was heard, so the person can see it and correct us */
  transcript: string | null;
}

/** Turns the API's reading of a message or recording into a card. Null when no amount was found. */
export function draftFromCapture(capture: CaptureResponse): Draft | null {
  const d = capture.draft;
  if (!d.canSave || d.amountKobo === null) return null;
  return {
    captureId: capture.id,
    amountText: String(d.amountKobo / 100),
    type: d.type,
    categoryId: d.category?.id ?? null,
    categoryName: d.category?.name ?? null,
    accountId: d.accountId,
    occurredAt: d.occurredAt,
    note: d.note ?? "",
    counterparty: d.counterparty,
    confidence: d.confidence,
    reasons: d.reasons,
    offline: false,
    uncertain: d.level !== "high" || d.reasons.length > 0,
    transcript: capture.transcript ?? null,
  };
}

/** The first number a person typed, used only when we cannot reach the server to read it properly. */
export const firstAmount = (text: string) => /\d[\d,]*(?:\.\d{1,2})?\s*[km]?\b/i.exec(text)?.[0]?.trim() ?? "";

/** With no signal we cannot read the words, so give a plain card with what they typed and let them fill it in. */
export function offlineDraft(typed: string): Draft {
  return {
    captureId: null,
    amountText: firstAmount(typed),
    type: "EXPENSE",
    categoryId: null,
    categoryName: null,
    accountId: null,
    occurredAt: new Date().toISOString(),
    note: typed,
    counterparty: null,
    confidence: null,
    reasons: [],
    offline: true,
    uncertain: false,
    transcript: null,
  };
}
