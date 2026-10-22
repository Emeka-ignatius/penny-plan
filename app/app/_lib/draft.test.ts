import { describe, expect, it } from "vitest";
import { draftFromCapture, firstAmount, offlineDraft, type CaptureResponse } from "./draft";

const capture = (over: Partial<CaptureResponse["draft"]> = {}, extra: Partial<CaptureResponse> = {}): CaptureResponse => ({
  id: "cap1", channel: "VOICE", status: "DRAFT", entryId: null, createdAt: "2026-10-18T10:00:00.000Z", transcript: "rice 4500",
  draft: { amountKobo: 450_000, type: "EXPENSE", category: { id: "cat_food", key: "food", name: "Food", matched: "rice" }, accountId: null, accountHint: null, occurredAt: "2026-10-18T10:00:00.000Z", note: "rice", counterparty: null, confidence: 0.9, level: "high", reasons: [], canSave: true, ...over },
  ...extra,
});

describe("a draft from what the API read", () => {
  it("fills the card, in naira, with the transcript for a voice note", () => {
    expect(draftFromCapture(capture())).toMatchObject({ captureId: "cap1", amountText: "4500", type: "EXPENSE", categoryId: "cat_food", categoryName: "Food", note: "rice", transcript: "rice 4500", offline: false, uncertain: false });
  });
  it("keeps kobo as naira with decimals, never as kobo", () => expect(draftFromCapture(capture({ amountKobo: 125_050 }))!.amountText).toBe("1250.5"));
  it("asks the person to check when it is unsure or has reasons", () => {
    expect(draftFromCapture(capture({ level: "medium" }))!.uncertain).toBe(true);
    expect(draftFromCapture(capture({ reasons: ["There is more than one amount in your message."] }))!.uncertain).toBe(true);
  });
  it("has no transcript for typed text", () => expect(draftFromCapture(capture({}, { transcript: null, channel: "TEXT" }))!.transcript).toBeNull());
  it("is null when no amount was found, so the screen can say so kindly", () => {
    expect(draftFromCapture(capture({ canSave: false, amountKobo: null }))).toBeNull();
    expect(draftFromCapture(capture({ amountKobo: null }))).toBeNull();
  });
  it("handles income and a missing category", () => {
    expect(draftFromCapture(capture({ type: "INCOME", category: null }))).toMatchObject({ type: "INCOME", categoryId: null, categoryName: null });
  });
});

describe("with no signal", () => {
  it("finds the first number typed", () => {
    expect(firstAmount("rice 4500 and beans 300")).toBe("4500");
    expect(firstAmount("gave mum 5k")).toBe("5k");
    expect(firstAmount("no number")).toBe("");
  });
  it("makes a plain card that says it is offline and keeps the words as the note", () => {
    expect(offlineDraft("bus 300")).toMatchObject({ amountText: "300", note: "bus 300", offline: true, captureId: null, transcript: null, type: "EXPENSE" });
  });
});
