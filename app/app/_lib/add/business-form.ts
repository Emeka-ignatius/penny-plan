import { TYPE_FOR_KIND, type BusinessCategory, type BusinessKind } from "@/lib/business/business-fields";
import { hasSignal, readBusinessWords } from "@/lib/business/business-words";
import { parseNairaInput } from "@/lib/money";
import type { LocalEntry } from "@/lib/offline-sync/db";
import type { EntryChanges, NewEntry } from "@/lib/offline-sync/outbox";
import { isoFromWhen, whenFromIso, type When } from "./when";

/** Everything on the business Add sheet, in one place. Typed words, the tabs and the tiles all fill this same card. */
export interface BusinessForm {
  kind: BusinessKind;
  amountText: string;
  /** only a cost has one */
  category: BusinessCategory | null;
  when: When;
  note: string;
}

export const blankBusinessForm = (kind: BusinessKind = "SALE"): BusinessForm => ({ kind, amountText: "", category: null, when: "today", note: "" });

/**
 * Can the business edit sheet open this entry? Only a live business entry. The personal side of a withdrawal has no business kind (it is
 * a personal entry that follows the withdrawal), so it is never offered here, and a deleted entry is gone.
 */
export const isEditableBusinessEntry = (e: LocalEntry | undefined | null): e is LocalEntry & { businessKind: BusinessKind } => !!e && !e.deleted && !!e.businessKind;

/** An existing business entry, as the card the Add sheet works with (the same card, so the same checks apply). */
export const formFromEntry = (e: LocalEntry & { businessKind: BusinessKind }, now: Date = new Date()): BusinessForm => ({
  kind: e.businessKind,
  amountText: String(e.amountKobo / 100),
  category: e.businessKind === "COST" ? (e.businessCategory ?? null) : null,
  when: whenFromIso(e.occurredAt, now),
  note: e.note ?? "",
});

export type BusinessEditCheck = { ok: true; changes: EntryChanges } | { ok: false; problem: BusinessFormProblem };

/**
 * What to send for an edited card, or what to ask the person to fix. Same checks as logging a new one. The time of day is left alone
 * unless the person moved the entry to another day (picking the same day must not shuffle it to "now").
 */
export function checkBusinessEdit(entry: LocalEntry, form: BusinessForm, now: Date = new Date()): BusinessEditCheck {
  const checked = checkBusinessForm(form, now);
  if (!checked.ok) return checked;
  const { entry: next } = checked;
  const sameDay = form.when === whenFromIso(entry.occurredAt, now);
  return {
    ok: true,
    changes: {
      type: next.type,
      amountKobo: next.amountKobo,
      note: next.note,
      businessKind: next.businessKind,
      businessCategory: next.businessCategory,
      ...(sameDay ? {} : { occurredAt: next.occurredAt }),
    },
  };
}

/** Has the person put anything in yet? Used to offer "Start again". */
export const isBusinessFormFilled = (f: BusinessForm): boolean => f.amountText !== "" || f.note.trim() !== "" || f.category !== null;

/** A cost category belongs to a cost; moving to another tab drops it (the person keeps what they typed). */
export const withBusinessKind = (f: BusinessForm, kind: BusinessKind): BusinessForm => ({ ...f, kind, category: kind === "COST" ? f.category : null });

/**
 * The one amount in some words, as the person wrote it ("15000", "20,000", "1.5k"), or null when there is none or more than one
 * ("sold 3 plates for 4500" has two: which is the money?). The preview declines rather than guess.
 */
export function singleAmount(text: string): string | null {
  const found = text.match(/\d(?:[\d,]*\d)?(?:\.\d{1,2})?(?:\s?[km]\b)?/gi);
  if (!found || found.length !== 1) return null;
  const amount = found[0].replace(/\s/g, "");
  return parseNairaInput(amount).ok ? amount : null;
}

export interface FilledFromWords {
  form: BusinessForm;
  /** which parts the words settled, so the sheet can say what it filled in and what is left to choose */
  found: { kind: boolean; amount: boolean; category: boolean };
}

/**
 * Typed words fill the card: the kind and the cost's category when business words name them, and the amount when there is exactly one.
 * Works with no signal (it is the phone's own light reading of `lib/business/business-words.ts`). Nothing is saved; the person checks
 * the card and presses Log it. Words that name nothing keep the tab the person is on.
 */
export function fillFromWords(form: BusinessForm, typed: string): FilledFromWords {
  const reading = readBusinessWords(typed, null);
  const signal = hasSignal(reading);
  const kind = signal ? reading.kind : form.kind;
  const category = kind === "COST" ? (signal ? reading.category : form.category) : null;
  const amount = singleAmount(reading.text);
  const note = form.note.trim() ? form.note : reading.text.trim();
  return {
    form: { ...form, kind, category, amountText: amount ?? form.amountText, note },
    found: { kind: signal, amount: amount !== null, category: kind === "COST" && category !== null },
  };
}

export type BusinessFormProblem = "empty" | "unreadable" | "zero" | "too-big" | "category";
export type BusinessFormCheck = { ok: true; entry: NewEntry } | { ok: false; problem: BusinessFormProblem };

/** The card, as an entry ready for the outbox, or what to ask the person to fix. The kind decides the type, as on the server. */
export function checkBusinessForm(form: BusinessForm, now: Date = new Date()): BusinessFormCheck {
  const amount = parseNairaInput(form.amountText.replace(/\.$/, ""));
  if (!amount.ok) return { ok: false, problem: amount.reason };
  if (form.kind === "COST" && !form.category) return { ok: false, problem: "category" };
  return {
    ok: true,
    entry: {
      type: TYPE_FOR_KIND[form.kind],
      amountKobo: amount.kobo,
      occurredAt: isoFromWhen(form.when, now),
      note: form.note,
      businessKind: form.kind,
      businessCategory: form.kind === "COST" ? form.category : null,
    },
  };
}
