import type { HomeCopy } from "@/lib/messages/copy";
import { formatNaira } from "@/lib/money";
import type { DebtsCopy } from "@/lib/messages/debts-copy";
import type { LocalEntry } from "@/lib/offline-sync/db";
import type { DebtView } from "@/lib/offline-sync/debts";

/**
 * "Ask Penny": plain questions answered from the person's OWN entries, by rules. It does not guess and it does not
 * call an AI: it understands a small set of questions (what was spent or received, on what, and when) and says so
 * when it cannot answer, offering the questions it can.
 */
export type AskPeriod = "today" | "week" | "last_week" | "month" | "last_month";

export interface CategoryRef {
  id: string;
  name: string;
  kind: "EXPENSE" | "INCOME";
  parentId: string | null;
}

export type Intent =
  | { kind: "category-total"; category: CategoryRef; ids: string[]; period: AskPeriod }
  | { kind: "total-spent"; period: AskPeriod }
  | { kind: "total-received"; period: AskPeriod }
  | { kind: "top-category"; period: AskPeriod }
  | { kind: "safe-today" }
  | { kind: "streak" }
  /** "how much do I owe", "who am I owing", "do I owe Tunde": answered from the debts on this phone */
  | { kind: "debts" }
  | { kind: "unknown" };

/** Everyday words for a category (the ones the API's reader also knows), so "pos", "danfo" or "chop" find it. */
const SYNONYMS: Record<string, string> = {
  pos: "pos_bank_charges", charges: "pos_bank_charges", charge: "pos_bank_charges", "bank charges": "pos_bank_charges",
  danfo: "transport_bus", bus: "transport_bus", brt: "transport_bus", keke: "transport_keke", okada: "transport_okada",
  transport: "transport", fare: "transport", nepa: "utilities", light: "utilities", electricity: "utilities",
  drugs: "health", hospital: "health", health: "health", chop: "food", food: "food", airtime: "airtime_data", data: "airtime_data",
  rent: "rent", school: "school_fees", ajo: "ajo_contributions", gift: "money_given_gifts", gifts: "money_given_gifts",
  family: "money_given_family", stock: "business_stock", salary: "salary_wages", sales: "business_sales",
  shopping: "shopping", clothes: "shopping", shoes: "shopping", footwear: "shopping",
};

const normalise = (q: string) => ` ${q.toLowerCase().replace(/[^a-z0-9₦\s]/g, " ").replace(/\s+/g, " ").trim()} `;
const has = (q: string, ...phrases: string[]) => phrases.some((p) => q.includes(` ${p} `));

export function detectPeriod(question: string): AskPeriod {
  const q = normalise(question);
  if (has(q, "today", "now")) return "today";
  if (has(q, "last week")) return "last_week";
  if (has(q, "last month", "previous month")) return "last_month";
  if (has(q, "this week", "week")) return "week";
  return "month"; // the question people ask most; "this month" and the default are the same
}

function findCategory(q: string, categories: CategoryRef[]): CategoryRef | null {
  // the person's own category names first, then the everyday words
  const words = q.trim().split(" ");
  for (const c of categories) {
    const name = c.name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    if (name.length >= 3 && q.includes(` ${name} `)) return c;
  }
  for (const phrase of ["bank charges"]) if (q.includes(` ${phrase} `)) return categories.find((c) => c.id === `cat_${SYNONYMS[phrase]}`) ?? null;
  for (const w of words) {
    const key = SYNONYMS[w];
    if (key) {
      const found = categories.find((c) => c.id === `cat_${key}`);
      if (found) return found;
    }
  }
  return null;
}

export function understand(question: string, categories: CategoryRef[]): Intent {
  const q = normalise(question);
  const period = detectPeriod(question);
  if (q.trim().length < 3) return { kind: "unknown" };

  if (has(q, "on track", "safe to spend", "can i spend", "left today", "allowance")) return { kind: "safe-today" };
  if (has(q, "streak", "days in a row", "days logged", "logged")) return { kind: "streak" };
  // Before the money words below: "how much am I owing" must not be read as "how much did I spend".
  if (has(q, "owe", "owes", "owing", "owed", "debt", "debts") && !has(q, "spend", "spent", "spending")) return { kind: "debts" };

  const category = findCategory(q, categories);
  if (category) {
    const ids = [category.id, ...categories.filter((c) => c.parentId === category.id).map((c) => c.id)];
    return { kind: "category-total", category, ids, period };
  }
  if (has(q, "receive", "received", "earn", "earned", "collect", "collected", "income", "came in", "money in")) return { kind: "total-received", period };
  if (has(q, "most", "biggest", "highest", "largest", "top")) return { kind: "top-category", period };
  if (has(q, "spend", "spent", "spending", "expenses", "expense", "pay", "paid", "how much")) return { kind: "total-spent", period };
  return { kind: "unknown" };
}

/** Local calendar boundaries on this phone (weeks start on Monday): [start, end). */
export function boundsOf(period: AskPeriod, now = new Date()): { start: Date; end: Date } {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sinceMonday = (day.getDay() + 6) % 7;
  const monday = new Date(day.getFullYear(), day.getMonth(), day.getDate() - sinceMonday);
  const add = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  if (period === "today") return { start: day, end: add(day, 1) };
  if (period === "week") return { start: monday, end: add(monday, 7) };
  if (period === "last_week") return { start: add(monday, -7), end: monday };
  if (period === "month") return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: new Date(now.getFullYear(), now.getMonth() + 1, 1) };
  return { start: new Date(now.getFullYear(), now.getMonth() - 1, 1), end: new Date(now.getFullYear(), now.getMonth(), 1) };
}

export interface Answer {
  text: string;
  /** where "From your entries" should lead: Activity, already filtered */
  link?: { period?: "TODAY" | "WEEK" | "MONTH"; categoryId?: string; type?: "EXPENSE" | "INCOME" };
  /** a page of the app to lead to instead (the debts page, for a debt answer) */
  page?: string;
}

export interface AnswerContext {
  entries: LocalEntry[];
  categories: CategoryRef[];
  copy: HomeCopy;
  now?: Date;
  /** today's safe-to-spend sentence from the API, shown as it was written */
  safeMessage?: string | null;
  streakDays?: number | null;
  /** the debts on this phone, and their words (only a debt question needs them) */
  debts?: DebtView[] | null;
  debtCopy?: DebtsCopy;
  /** what was asked, so a debt answer can find a name in it */
  question?: string;
}

const activityPeriod = (p: AskPeriod): "TODAY" | "WEEK" | "MONTH" | undefined => (p === "today" ? "TODAY" : p === "week" ? "WEEK" : p === "month" ? "MONTH" : undefined);

export function answer(intent: Intent, ctx: AnswerContext): Answer {
  const { copy } = ctx;
  const now = ctx.now ?? new Date();
  const inPeriod = (period: AskPeriod) => {
    const { start, end } = boundsOf(period, now);
    return ctx.entries.filter((e) => !e.deleted && Date.parse(e.occurredAt) >= start.getTime() && Date.parse(e.occurredAt) < end.getTime());
  };
  const total = (rows: LocalEntry[]) => rows.reduce((sum, e) => sum + e.amountKobo, 0);

  switch (intent.kind) {
    case "category-total": {
      const rows = inPeriod(intent.period).filter((e) => e.categoryId && intent.ids.includes(e.categoryId));
      const when = copy.whenWords[intent.period];
      if (rows.length === 0) return { text: copy.askCategoryNone(intent.category.name, when), link: { period: activityPeriod(intent.period), categoryId: intent.category.id } };
      return { text: copy.askCategoryTotal(formatNaira(total(rows)), intent.category.name, when, rows.length), link: { period: activityPeriod(intent.period), categoryId: intent.category.id } };
    }
    case "total-spent": {
      const rows = inPeriod(intent.period).filter((e) => e.type === "EXPENSE");
      const when = copy.whenWords[intent.period];
      return { text: rows.length === 0 ? copy.askNothing(when) : copy.askSpent(formatNaira(total(rows)), when, rows.length), link: { period: activityPeriod(intent.period), type: "EXPENSE" } };
    }
    case "total-received": {
      const rows = inPeriod(intent.period).filter((e) => e.type === "INCOME");
      const when = copy.whenWords[intent.period];
      return { text: rows.length === 0 ? copy.askNoneReceived(when) : copy.askReceived(formatNaira(total(rows)), when), link: { period: activityPeriod(intent.period), type: "INCOME" } };
    }
    case "top-category": {
      const rows = inPeriod(intent.period).filter((e) => e.type === "EXPENSE");
      const when = copy.whenWords[intent.period];
      if (rows.length === 0) return { text: copy.askNothing(when), link: { period: activityPeriod(intent.period), type: "EXPENSE" } };
      // spending is added up under each category's parent, so Bus and Keke count as Transport
      const parentOf = (id: string) => ctx.categories.find((c) => c.id === id)?.parentId ?? id;
      const sums = new Map<string, number>();
      for (const e of rows) sums.set(e.categoryId ? parentOf(e.categoryId) : "none", (sums.get(e.categoryId ? parentOf(e.categoryId) : "none") ?? 0) + e.amountKobo);
      const [topId, topKobo] = [...sums.entries()].sort((a, b) => b[1] - a[1])[0];
      const name = topId === "none" ? copy.noCategory : (ctx.categories.find((c) => c.id === topId)?.name ?? copy.noCategory);
      return { text: copy.askTop(name, formatNaira(topKobo), Math.round((topKobo / total(rows)) * 100), when), link: { period: activityPeriod(intent.period), categoryId: topId === "none" ? undefined : topId } };
    }
    case "safe-today":
      return { text: ctx.safeMessage || copy.askSafeFallback };
    case "streak":
      return { text: ctx.streakDays === null || ctx.streakDays === undefined ? copy.askStreakFallback : copy.streakLine(ctx.streakDays) };
    case "debts":
      return answerDebts(ctx);
    default:
      return { text: copy.askUnknown };
  }
}

const wordsOf = (text: string): string[] => text.toLowerCase().replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter(Boolean);

/** What is owed, from the debts on this phone: all of it, or one person's when a name in the question matches an open debt. */
function answerDebts(ctx: AnswerContext): Answer {
  const d = ctx.debtCopy;
  const page = "/app/budgets/debts";
  if (!d || !ctx.debts) return { text: ctx.copy.askUnknown };
  const open = ctx.debts.filter((v) => v.figures.status === "OPEN" && v.debt.direction === "I_OWE");
  if (open.length === 0) return { text: d.askDebtNone, page };

  const asked = new Set(wordsOf(ctx.question ?? ""));
  const named = open.filter((v) => wordsOf(v.debt.personName).some((w) => w.length >= 3 && asked.has(w)));
  if (named.length === 1) {
    const f = named[0].figures;
    return { text: f.remainingKobo === f.totalKobo ? d.askDebtOne(named[0].debt.personName, formatNaira(f.remainingKobo)) : d.askDebtPart(named[0].debt.personName, formatNaira(f.remainingKobo), formatNaira(f.totalKobo)), page };
  }
  const left = open.reduce((sum, v) => sum + v.figures.remainingKobo, 0);
  if (open.length === 1) return { text: left === open[0].figures.totalKobo ? d.askDebtOne(open[0].debt.personName, formatNaira(left)) : d.askDebtPart(open[0].debt.personName, formatNaira(left), formatNaira(open[0].figures.totalKobo)), page };
  const biggest = [...open].sort((a, b) => b.figures.remainingKobo - a.figures.remainingKobo);
  const shown = biggest.slice(0, 3).map((v) => `${v.debt.personName} ${formatNaira(v.figures.remainingKobo)}`);
  const list = shown.join(", ");
  return { text: open.length > shown.length ? d.askDebtManyMore(formatNaira(left), open.length, list, open.length - shown.length) : d.askDebtMany(formatNaira(left), open.length, list), page };
}
