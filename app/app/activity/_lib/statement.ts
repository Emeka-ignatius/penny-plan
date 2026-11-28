import type { statementCopy } from "@/lib/messages/statement-copy";
import type { StatementRequest } from "@/lib/queries/statements";

export type StatementChoice = StatementRequest["period"];

/** The request to send, or which line to show instead. The server checks the same things; this just answers without a trip. */
export function statementRequest(period: StatementChoice, from: string, to: string): { body: StatementRequest } | { problem: "pickDates" | "datesOrder" } {
  if (period !== "CUSTOM") return { body: { period } };
  if (!from || !to) return { problem: "pickDates" };
  const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
  if (!(days >= 1 && days <= 366)) return { problem: "datesOrder" };
  return { body: { period, from, to } };
}

const BY_REASON: Record<string, keyof typeof statementCopy> = {
  STATEMENT_TOO_SOON: "tooSoon",
  STATEMENT_LIMIT: "limit",
  NO_EMAIL: "noEmail",
  EMAIL_NOT_SET_UP: "notReady",
  EMAIL_FAILED: "notReady",
  STATEMENT_TOO_BIG: "tooBig",
};

/** Which of the statement lines explains why the server would not, or null for anything else (the usual kind messages cover it). */
export function statementProblem(error: unknown): keyof typeof statementCopy | null {
  const reason = (error as { details?: { reason?: unknown } } | null)?.details?.reason;
  return typeof reason === "string" ? (BY_REASON[reason] ?? null) : null;
}
