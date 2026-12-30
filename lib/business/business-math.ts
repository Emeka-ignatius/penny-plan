/**
 * The numbers of a business (docs/business_v1/SPEC_BUSINESS.md, section 6), as pure functions, a mirror of the API's
 * `src/modules/business/business-math.ts`. No network, no clock, no time zone: entries arrive with the person's LOCAL day already worked
 * out ("2026-12-06"), so the phone can show the very same numbers with no signal.
 *
 * Both files are tested against `test/fixtures/business-math.v2.json` (byte-identical in both repos, checksum-verified); `v1` still
 * passes unchanged (it uses only the first ten categories). Never edit a published fixture; add the next version. Nothing here is ever
 * stored: profit, margin and the cash estimate are worked out each time.
 */
export type BusinessMathKind = "SALE" | "COST" | "CAPITAL_IN" | "OWNER_DRAW";
export type BusinessMathCategory =
  | "STOCK"
  | "PACKAGING"
  | "SPOILAGE"
  | "TRANSPORT"
  | "DELIVERY"
  | "RENT"
  | "STAFF"
  | "UTILITIES"
  | "ELECTRICITY"
  | "WATER"
  | "DATA_AIRTIME"
  | "EQUIPMENT"
  | "REPAIRS"
  | "SUPPLIES"
  | "MARKETING"
  | "FEES"
  | "LEVIES"
  | "OTHER";

/** The order categories are listed in when two cost the same. The ten of v1 keep their order among themselves, so every v1 answer is unchanged. */
export const CATEGORY_ORDER: readonly BusinessMathCategory[] = ["STOCK", "PACKAGING", "SPOILAGE", "TRANSPORT", "DELIVERY", "RENT", "STAFF", "UTILITIES", "ELECTRICITY", "WATER", "DATA_AIRTIME", "EQUIPMENT", "REPAIRS", "SUPPLIES", "MARKETING", "FEES", "LEVIES", "OTHER"];
/**
 * Cost of goods: what was bought to sell, what it was packed in, and stock that spoilt before it was sold (owner, 29 Dec 2026). Every
 * other cost is an operating (running) cost.
 */
export const COST_OF_GOODS: ReadonlySet<BusinessMathCategory> = new Set(["STOCK", "PACKAGING", "SPOILAGE"]);

/** One business entry that is not deleted. */
export interface BusinessMathEntry {
  kind: BusinessMathKind;
  /** set on a COST only */
  category: BusinessMathCategory | null;
  amountKobo: number;
  /** the person's local calendar day, "2026-12-06" */
  day: string;
}

export interface DayFigures {
  day: string;
  salesKobo: number;
  costsKobo: number;
  netProfitKobo: number;
}

export interface PeriodFigures {
  salesKobo: number;
  costOfGoodsKobo: number;
  operatingCostsKobo: number;
  grossProfitKobo: number;
  netProfitKobo: number;
  /** net profit as a whole percent of sales, rounded toward zero; null when there were no sales */
  marginPercent: number | null;
  capitalInKobo: number;
  withdrawalsKobo: number;
  /** every category with a cost in the period, biggest first */
  costsByCategory: { category: BusinessMathCategory; amountKobo: number }[];
  /** among days with a sale or a cost; a tie goes to the earlier day. Null when there were none */
  bestDay: { day: string; netProfitKobo: number } | null;
  worstDay: { day: string; netProfitKobo: number } | null;
  /** one row for every day from the first to the last, zeros included */
  daily: DayFigures[];
}

/** The all-time sums, by kind, of the business's entries that are not deleted. */
export interface BusinessTotals {
  salesKobo: number;
  costsKobo: number;
  capitalInKobo: number;
  withdrawalsKobo: number;
}

export interface AllTimeFigures {
  capitalInKobo: number;
  withdrawalsKobo: number;
  netProfitKobo: number;
  /** opening cash + capital + sales - costs - withdrawals. An estimate from what was logged, never a balance */
  cashEstimateKobo: number;
  /** all-time net profit, never below 0; null when no capital was put in (nothing to earn back) */
  earnedBackKobo: number | null;
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const dayNumber = (day: string) => {
  const m = DAY.exec(day);
  if (!m) throw new Error(`not a day: ${day}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000;
};
const dayText = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);

/** Net profit as a whole percent of sales, rounded toward zero, in whole numbers only (no floating point anywhere). */
export function marginPercent(netProfitKobo: number, salesKobo: number): number | null {
  if (salesKobo <= 0) return null;
  return Number((BigInt(netProfitKobo) * BigInt(100)) / BigInt(salesKobo));
}

/** Everything about the days from `firstDay` to `lastDay` (both included). Entries outside them are left out. */
export function periodFigures(entries: BusinessMathEntry[], firstDay: string, lastDay: string): PeriodFigures {
  const first = dayNumber(firstDay);
  const last = dayNumber(lastDay);
  const inRange = entries.filter((e) => {
    const n = dayNumber(e.day);
    return n >= first && n <= last;
  });

  let salesKobo = 0;
  let costOfGoodsKobo = 0;
  let operatingCostsKobo = 0;
  let capitalInKobo = 0;
  let withdrawalsKobo = 0;
  const byCategory = new Map<BusinessMathCategory, number>();
  const byDay = new Map<number, { sales: number; costs: number }>();

  for (const e of inRange) {
    if (e.kind === "CAPITAL_IN") capitalInKobo += e.amountKobo;
    else if (e.kind === "OWNER_DRAW") withdrawalsKobo += e.amountKobo;
    else {
      const n = dayNumber(e.day);
      const d = byDay.get(n) ?? { sales: 0, costs: 0 };
      if (e.kind === "SALE") {
        salesKobo += e.amountKobo;
        d.sales += e.amountKobo;
      } else {
        const category = e.category ?? "OTHER";
        if (COST_OF_GOODS.has(category)) costOfGoodsKobo += e.amountKobo;
        else operatingCostsKobo += e.amountKobo;
        byCategory.set(category, (byCategory.get(category) ?? 0) + e.amountKobo);
        d.costs += e.amountKobo;
      }
      byDay.set(n, d);
    }
  }

  const netProfitKobo = salesKobo - costOfGoodsKobo - operatingCostsKobo;
  const costsByCategory = CATEGORY_ORDER.filter((c) => byCategory.has(c))
    .map((category) => ({ category, amountKobo: byCategory.get(category)! }))
    .sort((a, b) => b.amountKobo - a.amountKobo); // a stable sort: equal amounts keep the category order

  let bestDay: PeriodFigures["bestDay"] = null;
  let worstDay: PeriodFigures["worstDay"] = null;
  for (const n of [...byDay.keys()].sort((a, b) => a - b)) {
    const d = byDay.get(n)!;
    const net = d.sales - d.costs;
    if (!bestDay || net > bestDay.netProfitKobo) bestDay = { day: dayText(n), netProfitKobo: net };
    if (!worstDay || net < worstDay.netProfitKobo) worstDay = { day: dayText(n), netProfitKobo: net };
  }

  const daily: DayFigures[] = [];
  for (let n = first; n <= last; n++) {
    const d = byDay.get(n) ?? { sales: 0, costs: 0 };
    daily.push({ day: dayText(n), salesKobo: d.sales, costsKobo: d.costs, netProfitKobo: d.sales - d.costs });
  }

  return {
    salesKobo,
    costOfGoodsKobo,
    operatingCostsKobo,
    grossProfitKobo: salesKobo - costOfGoodsKobo,
    netProfitKobo,
    marginPercent: marginPercent(netProfitKobo, salesKobo),
    capitalInKobo,
    withdrawalsKobo,
    costsByCategory,
    bestDay,
    worstDay,
    daily,
  };
}

/** The whole life of the business: what went in, what came out, and what it should have now. */
export function allTimeFigures(totals: BusinessTotals, openingCashKobo: number | null): AllTimeFigures {
  const netProfitKobo = totals.salesKobo - totals.costsKobo;
  return {
    capitalInKobo: totals.capitalInKobo,
    withdrawalsKobo: totals.withdrawalsKobo,
    netProfitKobo,
    cashEstimateKobo: (openingCashKobo ?? 0) + totals.capitalInKobo + netProfitKobo - totals.withdrawalsKobo,
    earnedBackKobo: totals.capitalInKobo > 0 ? Math.max(0, netProfitKobo) : null,
  };
}

/** The all-time sums from a list of entries (the phone has the entries; the API sums them in the database instead). */
export function totalsOf(entries: BusinessMathEntry[]): BusinessTotals {
  const totals: BusinessTotals = { salesKobo: 0, costsKobo: 0, capitalInKobo: 0, withdrawalsKobo: 0 };
  for (const e of entries) {
    if (e.kind === "SALE") totals.salesKobo += e.amountKobo;
    else if (e.kind === "COST") totals.costsKobo += e.amountKobo;
    else if (e.kind === "CAPITAL_IN") totals.capitalInKobo += e.amountKobo;
    else totals.withdrawalsKobo += e.amountKobo;
  }
  return totals;
}
