import { adminCopy } from "@/lib/messages/admin-copy";
import { surveyQuestions, WHATSAPP_ISSUE_CHOICES } from "@/lib/messages/survey-copy";

/** "45%" for part of a whole, or a dash when there is no whole yet. */
export const percent = (part: number, whole: number): string => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : "-");

/** The words for an answer id, as the person saw them on the survey. Falls back to the id so nothing is ever blank. */
export function answerLabel(question: string, id: string): string {
  if (question === "whatsappIssues") return WHATSAPP_ISSUE_CHOICES.find((c) => c.id === id)?.label ?? id;
  const q = surveyQuestions.find((x) => x.id === question);
  if (!q) return id;
  if (q.kind === "scale") return q.faces.find((f) => String(f.value) === id)?.label ?? id;
  if (q.kind === "single" || q.kind === "multi") return [...q.choices, ...(q.kind === "single" && q.none ? [q.none] : [])].find((c) => c.id === id)?.label ?? id;
  return id;
}

export interface BarRow {
  key: string;
  label: string;
  value: number;
}

/**
 * Every choice of a question in the order people saw it, including the ones nobody picked (a zero is information),
 * followed by any stored answer that is no longer on the survey.
 */
export function rowsFor(question: string, counts: Record<string, number>): BarRow[] {
  const q = surveyQuestions.find((x) => x.id === question);
  const known: string[] =
    question === "whatsappIssues"
      ? WHATSAPP_ISSUE_CHOICES.map((c) => c.id)
      : !q
        ? []
        : q.kind === "scale"
          ? q.faces.map((f) => String(f.value))
          : q.kind === "single" || q.kind === "multi"
            ? [...q.choices, ...(q.kind === "single" && q.none ? [q.none] : [])].map((c) => c.id)
            : [];
  const extra = Object.keys(counts).filter((k) => !known.includes(k));
  return [...known, ...extra].map((key) => ({ key, label: answerLabel(question, key), value: counts[key] ?? 0 }));
}

/** How far to trust the "very disappointed" share: the usual advice is to wait for around 40 answers. */
export const PMF_MIN_ANSWERS = 40;
export const pmfNote = (answered: number): string | null => (answered === 0 ? adminCopy.pmfNone : answered < PMF_MIN_ANSWERS ? adminCopy.pmfSmall(answered) : null);

/** "17 Nov" from "2026-11-17", the same in every time zone (it is a calendar day, not a moment). */
export const shortDate = (isoDay: string): string => {
  const [y, m, d] = isoDay.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
};

/** How tall a column or how long a bar is, as a percent of the biggest, never below a sliver when the value is above zero. */
export const scale = (value: number, max: number): number => (max <= 0 || value <= 0 ? 0 : Math.max(3, Math.round((value / max) * 100)));

/** The word as it was in the link, and "direct" in words. */
export const sourceLabel = (source: string): string => (source === "direct" ? adminCopy.direct : source);
