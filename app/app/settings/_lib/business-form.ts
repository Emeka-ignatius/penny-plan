import { parseNairaInput } from "@/lib/money";

export const NAME_MIN = 2;
export const NAME_MAX = 40;

export interface BusinessForm {
  name: string;
  /** a calendar day, "2026-12-08" */
  startedOn: string;
  /** what was typed in the "cash the business has now" box; empty means none */
  cashText: string;
}

export type BusinessFormProblem = "name-short" | "name-long" | "day-missing" | "day-future" | "cash-unreadable" | "cash-zero" | "cash-too-big";

export type BusinessFormResult =
  | { ok: true; value: { name: string; startedOn: string; openingCashKobo: number | null } }
  | { ok: false; problems: Partial<Record<"name" | "startedOn" | "cash", BusinessFormProblem>> };

/** Today as the person's own calendar day, "2026-12-08" (never the UTC day: near midnight in Lagos those differ). */
export function todayLocal(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Checks the "I run a business" form before it is sent, with the same limits as the API (name 2 to 40 letters, a start day that is
 * not in the future, cash as whole kobo or none), so a mistake is caught in the box with kind words and the typing is never lost.
 */
export function checkBusinessForm(form: BusinessForm, today: string = todayLocal()): BusinessFormResult {
  const problems: Extract<BusinessFormResult, { ok: false }>["problems"] = {};
  const name = form.name.trim().replace(/\s+/g, " ");
  if (name.length < NAME_MIN) problems.name = "name-short";
  else if (name.length > NAME_MAX) problems.name = "name-long";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.startedOn)) problems.startedOn = "day-missing";
  else if (form.startedOn > today) problems.startedOn = "day-future"; // calendar days compare correctly as text

  let openingCashKobo: number | null = null;
  if (form.cashText.trim()) {
    const cash = parseNairaInput(form.cashText);
    if (cash.ok) openingCashKobo = cash.kobo;
    else problems.cash = cash.reason === "unreadable" ? "cash-unreadable" : cash.reason === "zero" ? "cash-zero" : "cash-too-big";
  }

  if (Object.keys(problems).length > 0) return { ok: false, problems };
  return { ok: true, value: { name, startedOn: form.startedOn, openingCashKobo } };
}
