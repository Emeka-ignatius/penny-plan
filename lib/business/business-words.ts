import type { BusinessCategory, BusinessKind } from "./business-fields";

/**
 * Business words, read by plain rules: a light PREVIEW of the API's `src/modules/capture/parser/business.ts` (docs/business_v1/SPEC_BUSINESS.md
 * section 8), used by the business Add sheet so typed words fill the card with no signal. The API's reader stays the authority.
 *
 * It may decline, never disagree. The one place it declines: the API's last resort for a cost is the PERSONAL word classifier
 * ("bus" is a transport, "lunch" is food) and then OTHER. The web has no copy of that classifier, so when no business rule names the
 * cost this says `category: null` ("I don't know, choose") instead of guessing. Every other field, and every category it does name,
 * must equal the API's; `business-words.test.ts` runs the shared `business-phrases.v1.json` to prove it.
 *
 * Keep the patterns identical to the API's. A rule changed there is changed here in the same slice, with a new `*.v2.json` fixture.
 */
export interface BusinessWords {
  /** "b sold 15000", "biz ingredients 8500", "Business, sold ...": the person said business outright */
  prefixed: boolean;
  /** the words without the prefix */
  text: string;
  /** the words name the business ("took 10k from the business", "biz") */
  names: boolean;
  /** words a business would use ("sold", "customers", "stock", "for the shop") */
  words: boolean;
  kind: BusinessKind;
  /** only for a cost; null when no business rule names it (the API would fall back to a personal-word guess, then OTHER) */
  category: BusinessCategory | null;
}

const PREFIX = /^\s*(b|biz|business)\b[\s,.:;!-]+(?=\S)/i;
const NAMES = /\b(business|biz)\b/;
const WORDS = /\b(sold|sell|selling|sales?|customers?|stock|restock(ed)?|ingredients?|supplier|wholesale|shop|stall|invest(ed|ing|ment)?|capital|withdr[ae]w|withdrawal|profit)\b/;

const CAPITAL = /\b(invest(ed|ing|ment)?|capital|put\b.*\b(in|into)\b|added\b.*\b(to|into)\b.*\b(business|biz|shop))\b/;
const DRAW = new RegExp(
  [
    String.raw`\b(withdr[ae]w|withdrawal)\b`,
    String.raw`\b(took|take|taking)\b.*\b(out|from (the |my )?(business|biz|shop|sales|till|drawer)|for (me|myself))\b`,
    String.raw`\b(pa(id|y) myself|for myself|my salary|my own (use|pocket))\b`,
  ].join("|"),
);
// "sales" is a sale, but a "sales girl" is staff.
const SALE = /\b(sold|sell|selling|customers? paid|paid me|bought from me)\b|\bsales?\b(?! ?(girl|boy|rep|person|man|lady)s?\b)/;

/** Cost categories, in the order they are tried: the first that matches wins. */
const COST_RULES: [BusinessCategory, RegExp][] = [
  ["TRANSPORT", /\b(delivery|deliveries|deliver(ed)?|dispatch|logistics|waybill)\b/],
  ["PACKAGING", /\b(packaging|package|nylons?|cartons?|containers?|take ?aways?|plates?|foil|wrappers?|labels?|stickers?|cups?|straws?)\b/],
  ["STAFF", /\b(staff|salary|salaries|wages?|workers?|apprentices?|helpers?|sales ?(girl|boy)s?)\b/],
  ["RENT", /\b(rent|lease)\b/],
  ["MARKETING", /\b(adverts?|advertising|ads|marketing|promo(tion)?s?|flyers?|banners?|instagram|facebook|tiktok|boost(ed|ing)?)\b/],
  ["FEES", /\b(fees?|charges?|levy|levies|tax(es)?|licen[cs]e|permit|tickets?|dues|commission|pos)\b/],
  ["UTILITIES", /\b(gas|light|nepa|phcn|electricity|prepaid|meter|diesel|fuel|petrol|water|data|airtime|internet|wifi)\b/],
  ["EQUIPMENT", /\b(equipment|machines?|freezer|fridge|blender|oven|generator|stove|cylinder|cooler|scale|mixer|tools?|laptop|phone|pots?)\b/],
  ["TRANSPORT", /\b(transport|keke|okada|bike|uber|bolt|bus|taxi|cab|fare)\b/],
  ["STOCK", /\b(ingredients?|stock|restock(ed)?|goods|materials?|supplies|produce|wholesale|market|foodstuffs?|rice|beans|garri|oil|tomato(es)?|pepper|onions?|yam|flour|sugar|meat|chicken|fish|eggs?|bread|drinks|spices?|vegetables|fabric|hair)\b/],
];

const plain = (text: string) => text.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

/** What a cost was for, by the business rules alone. Null when none of them names it. */
export function costCategoryFromWords(text: string): BusinessCategory | null {
  const words = plain(text);
  for (const [category, rule] of COST_RULES) if (rule.test(words)) return category;
  return null;
}

/**
 * Reads typed words as a business entry. `type` is what the personal reader made of the same words (money in or out); the sheet has no
 * such reading, so it passes null and treats a plain "COST with nothing named" as "no signal" (see `hasSignal`).
 */
export function readBusinessWords(raw: string, type: "INCOME" | "EXPENSE" | null): BusinessWords {
  const prefix = PREFIX.exec(raw);
  const text = prefix ? raw.slice(prefix[0].length) : raw;
  const words = plain(text);
  const kind: BusinessKind = CAPITAL.test(words) ? "CAPITAL_IN" : DRAW.test(words) ? "OWNER_DRAW" : SALE.test(words) || type === "INCOME" ? "SALE" : "COST";
  return {
    prefixed: prefix !== null,
    text,
    names: NAMES.test(words),
    words: WORDS.test(words),
    kind,
    category: kind === "COST" ? costCategoryFromWords(text) : null,
  };
}

/** Did the words say anything about WHICH kind of entry this is? A bare "5000" does not, so the sheet keeps the tab it is on. */
export const hasSignal = (r: BusinessWords): boolean => r.kind !== "COST" || r.category !== null;
