import type { components } from "@/lib/api/schema";
import type { DebtView } from "@/lib/offline-sync/debts";

/** What the API said a typed message might be about a debt ("paid Tunde 20k", "I owe Ada 50k"). */
export type DebtHint = NonNullable<components["schemas"]["CaptureResponse"]["debtHint"]>;

/** Another person named in the same message ("I owe Tunde 5k and Ada 3k"). */
export interface Other {
  name: string;
  amountKobo: number;
  note?: string | null;
}

/**
 * What the Add sheet offers for such a message. The API reads the words; the debts live on the phone, so the matching happens here
 * and works with no extra call. Nothing is saved by this: the person always taps.
 */
export type DebtOffer =
  /** exactly one open debt fits: record the payment on it */
  | { kind: "pay"; debtId: string; name: string; amountKobo: number; leftKobo: number; note: string | null }
  /** more than one fits: choose which */
  | { kind: "pay-pick"; amountKobo: number; note: string | null }
  /** no debt fits, or "I owe" / "borrowed" with a new name: add a debt */
  | { kind: "new"; name: string; amountKobo: number; note: string | null; dueOn: string | null; others: Other[] }
  /** "I owe Tunde 50k" while Tunde is already open: nothing new, add to it or leave it */
  | { kind: "exists"; debtId: string; name: string; amountKobo: number; leftKobo: number };

const norm = (name: string): string => name.toLowerCase().replace(/[^\p{L}\s]/gu, " ").replace(/\s+/g, " ").trim();

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length];
}

/** How well a typed name fits a debt's name: 1 the whole name, 2 one of its words, 3 the start of it, 4 a near spelling, 0 no. (Same rules as the API.) */
function tier(query: string, debtName: string): 0 | 1 | 2 | 3 | 4 {
  const q = norm(query);
  const n = norm(debtName);
  if (!q || !n) return 0;
  if (q === n) return 1;
  const nameWords = n.split(" ");
  if (q.split(" ").every((w) => nameWords.includes(w))) return 2;
  if (q.length >= 3 && (n.startsWith(q) || nameWords.some((w) => w.startsWith(q)))) return 3;
  const allowed = q.length >= 6 ? 2 : q.length >= 4 ? 1 : 0;
  if (allowed > 0 && nameWords.some((w) => Math.abs(w.length - q.length) <= allowed && distance(q, w) <= allowed)) return 4;
  return 0;
}

/** The open debts that fit best: only the closest tier counts. */
export function matchOpen(name: string, views: DebtView[]): DebtView[] {
  const scored = views.filter((v) => v.figures.status === "OPEN" && v.debt.direction === "I_OWE").map((v) => ({ v, t: tier(name, v.debt.personName) })).filter((s) => s.t > 0);
  if (scored.length === 0) return [];
  const best = Math.min(...scored.map((s) => s.t));
  return scored.filter((s) => s.t === best).map((s) => s.v);
}

export function offerFor(hint: DebtHint, views: DebtView[]): DebtOffer | null {
  const matches = matchOpen(hint.name, views);
  const one = matches.length === 1 ? matches[0] : null;
  const note = hint.note ?? null;
  const info = one && { debtId: one.debt.id, name: one.debt.personName, amountKobo: hint.amountKobo, leftKobo: one.figures.remainingKobo, note };

  if (hint.intent === "repay") {
    if (matches.length > 1) return { kind: "pay-pick", amountKobo: hint.amountKobo, note };
    // A payment to a name that is not a debt is most likely ordinary spending ("paid rent 50k"): no offer, so nobody is nagged.
    return info ? { kind: "pay", ...info } : null;
  }
  // "owe" / "borrowed". Several people in one message always go to the Add-debt sheet, which checks each name itself.
  const others = hint.others ?? [];
  if (others.length > 0) return { kind: "new", name: hint.name, amountKobo: hint.amountKobo, note, dueOn: hint.dueOn ?? null, others };
  if (info) return { kind: "exists", debtId: info.debtId, name: info.name, amountKobo: info.amountKobo, leftKobo: info.leftKobo };
  if (matches.length > 1) return { kind: "exists", debtId: matches[0].debt.id, name: matches[0].debt.personName, amountKobo: hint.amountKobo, leftKobo: matches[0].figures.remainingKobo };
  return { kind: "new", name: hint.name, amountKobo: hint.amountKobo, note, dueOn: hint.dueOn ?? null, others: [] };
}

/** Whole naira as the amount box wants it ("20000"; kobo only when there are some). */
export const nairaParam = (kobo: number): string => (kobo % 100 === 0 ? String(kobo / 100) : (kobo / 100).toFixed(2));
