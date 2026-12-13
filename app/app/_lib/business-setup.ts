import type { NewEntry } from "@/lib/offline-sync/outbox";
import { dayKey, isoFromWhen } from "./add/when";

/** The money put in to start, as a capital entry dated the start day. Not a sale, and never in personal totals. */
export const capitalEntry = (amountKobo: number, startedOn: string, now: Date = new Date()): NewEntry => ({
  type: "INCOME",
  amountKobo,
  occurredAt: isoFromWhen(startedOn === dayKey(now) ? "today" : startedOn, now),
  note: "",
  businessKind: "CAPITAL_IN",
  businessCategory: null,
});

/**
 * May a business entry be put in the outbox? Only when the server has confirmed the business. A business entry that reaches the
 * server before its business exists is saved as the person's own money and stays there, so this is the guard that stops it.
 */
export const canQueueBusinessEntry = (state: { business: unknown } | null | undefined): boolean => !!state?.business;

export interface BusinessSetupSteps {
  online: boolean;
  /** the server already has the business */
  exists: boolean;
  create: () => Promise<unknown>;
  capital: NewEntry | null;
  queue: (entry: NewEntry) => Promise<unknown>;
  /** for a business-only person, this is what finishes setup; null otherwise */
  stamp: (() => Promise<unknown>) | null;
}

/**
 * The "Your business" screen's Continue, in the only safe order: the business first, then the capital entry, then the mark. With no
 * signal nothing at all is done (the form keeps what was typed). If making the business fails, this throws and nothing is queued.
 */
export async function finishBusinessSetup({ online, exists, create, capital, queue, stamp }: BusinessSetupSteps): Promise<"done" | "offline"> {
  if (!online) return "offline";
  if (!exists) await create();
  if (capital) await queue(capital);
  if (stamp) await stamp();
  return "done";
}
