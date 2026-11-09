import type { HomeCopy } from "@/lib/messages/copy";
import type { DebtsCopy } from "@/lib/messages/debts-copy";
import { DebtInputError } from "@/lib/offline-sync/debts";
import type { ParsedAmount } from "@/lib/money";

/** The words for a problem the phone found before saving: what happened, then what to do. Null when it was not one of ours. */
export function debtProblemText(error: unknown, d: DebtsCopy, app: HomeCopy): string | null {
  if (!(error instanceof DebtInputError)) return null;
  switch (error.problem) {
    case "name":
      return d.problems.name;
    case "tooMany":
      return d.problems.tooMany;
    case "tooBig":
      return d.problems.tooBig;
    case "gone":
      return d.problems.gone;
    case "date":
      return d.problems.date;
    default:
      return app.amountUnreadable;
  }
}

/** Why an amount box could not be read, in the app's usual words. */
export const amountProblemText = (reason: Extract<ParsedAmount, { ok: false }>["reason"], app: HomeCopy): string =>
  ({ empty: app.noAmount, unreadable: app.amountUnreadable, zero: app.amountZero, "too-big": app.amountTooBig })[reason];
