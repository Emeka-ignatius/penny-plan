import type { Draft } from "../draft";
import { whenFromIso, type When } from "./when";

/** Everything on the Add sheet, in one place. Typing, speaking and pasting all fill this same card. */
export interface Form {
  type: "EXPENSE" | "INCOME";
  amountText: string;
  categoryId: string | null;
  when: When;
  note: string;
  accountId: string | null;
  counterparty: string | null;
  confidence: number | null;
  /** set when the words were read by the API, so it can be told the card was right */
  captureId: string | null;
  reasons: string[];
  offline: boolean;
  uncertain: boolean;
  /** for a voice note: what was heard */
  transcript: string | null;
}

export const blankForm = (): Form => ({ type: "EXPENSE", amountText: "", categoryId: null, when: "today", note: "", accountId: null, counterparty: null, confidence: null, captureId: null, reasons: [], offline: false, uncertain: false, transcript: null });

/** A reading of typed, pasted or spoken words, as the card to check. */
export const formFromDraft = (d: Draft, now: Date = new Date()): Form => ({
  type: d.type,
  amountText: d.amountText,
  categoryId: d.categoryId,
  when: whenFromIso(d.occurredAt, now),
  note: d.note,
  accountId: d.accountId,
  counterparty: d.counterparty,
  confidence: d.confidence,
  captureId: d.captureId,
  reasons: d.reasons,
  offline: d.offline,
  uncertain: d.uncertain,
  transcript: d.transcript,
});

/** Has the person put anything in yet? Used to offer "Start again" and to know there is something worth keeping. */
export const isFilled = (f: Form): boolean => f.amountText !== "" || f.note.trim() !== "" || f.categoryId !== null;

/** A category belongs to one kind of entry; keep it only if it still fits the kind just chosen. */
export const withType = (f: Form, type: Form["type"], kindOf: (categoryId: string) => "EXPENSE" | "INCOME" | undefined): Form => ({ ...f, type, categoryId: f.categoryId && kindOf(f.categoryId) === type ? f.categoryId : null });
