import type { BusinessCategory, BusinessKind } from "./business-fields";

/**
 * Business words, read by plain rules: a light PREVIEW of the API's `src/modules/capture/parser/business.ts` (docs/business_v1/SPEC_BUSINESS.md
 * section 8), used by the business Add sheet so typed words fill the card with no signal. The API's reader stays the authority.
 *
 * It may decline, never disagree. The one place it declines: the API's last resort for a cost is the PERSONAL word classifier
 * ("bus" is a transport, "lunch" is food) and then OTHER. The web has no copy of that classifier, so when no business rule names the
 * cost this says `category: null` ("I don't know, choose") instead of guessing. Every other field, and every category it does name,
 * must equal the API's; `business-words.test.ts` runs the shared `business-phrases.v2.json` (and v1) to prove it.
 *
 * Keep the patterns identical to the API's. A rule changed there is changed here in the same slice, with the next `*.vN.json` fixture.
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

/**
 * "<word>" unless the word just before it is one of `before` (the API's `(?<!(a|b) )word`). Written without a lookbehind: the web
 * build targets ES2017 and older phone browsers throw on one. The words are plain here (lower case, letters and digits, one space
 * between words), so "the word just before" is the whole previous word, and "ends with one of `before`" matches the API exactly.
 */
const notAfter = (before: string, word: string) => String.raw`(?:^|(?:^|\s)(?!\w*(?:${before})\s)\w+\s)(?:${word})\b`;

/**
 * Cost categories, in the order they are tried: the first that matches wins. The same patterns, in the same order, as the API's
 * (eight categories added 30 Dec 2026, `business-phrases.v2.json`). The order settles the overlaps:
 * - a repair beats the thing repaired ("fix generator" is REPAIRS, not EQUIPMENT), and spoilt stock beats stock;
 * - delivery beats fuel and transport ("fuel for delivery bike" is DELIVERY; "fuel for gen" is gas & fuel; "bike to market" is
 *   transport);
 * - small items for the shop (soap, stationery) are SUPPLIES unless the words say they are stock to sell ("restock soap").
 */
const SELLING = String.raw`^(?!.*\b(restock(ed|ing)?|stock|wholesale|to sell|for sale|resell)\b)`;
const COST_RULES: [BusinessCategory, RegExp][] = [
  [
    "REPAIRS",
    /\b(repairs?|repaired|repairing|fix|fixed|fixing|mechanic|vulcani[sz]er|vulcani[sz]e|servic(ed|ing)|(gen|generator|car|bike|ac|engine) service|service (the |my |our )?(gen|generator|freezer|fridge|machine|car|bike|ac|engine)|maintenance|technician|electrician|plumber|welder|welding|carpenter|rewir(e|ed|ing)|panel ?beat(er|ing)?|spare ?parts?)\b/,
  ],
  [
    "SPOILAGE",
    /\b(spoil(t|ed|ing|age)?|went bad|gone bad|go bad|rotten|rott(ed|ing)|rot|expired|expiry|damaged|wasted|waste(?! ?(bins?|collection|disposal|nylons?|baskets?))|thr(ew|own) away|pour(ed)? away|condemned)\b/,
  ],
  ["DELIVERY", new RegExp(String.raw`\b(delivery|deliveries|deliver(ed|ing)?|dispatch(ed|er)?|logistics|waybill(ed)?|courier|shipping)\b|` + notAfter("okada|bike|keke", "riders?"))],
  ["PACKAGING", /\b(packaging|package|nylons?|cartons?|containers?|take ?aways?|plates?|foil|wrappers?|labels?|stickers?|cups?|straws?|(paper|carrier|shopping) bags?)\b/],
  ["STAFF", /\b(staff|salary|salaries|wages?|workers?|apprentices?|helpers?|sales ?(girl|boy)s?)\b/],
  ["RENT", /\b(rent|lease)\b/],
  ["MARKETING", /\b(adverts?|advertising|ads|marketing|promo(tion)?s?|flyers?|banners?|instagram|facebook|tiktok|boost(ed|ing)?)\b/],
  [
    "LEVIES",
    new RegExp(
      String.raw`\b(levy|levies|tax(es)?|vat|council|local government|lga|union(?! ?bank)|dues|permit|licen[cs]e|task ?force|agbero|association|revenue)\b|` +
        notAfter("bus|train|flight|plane|boat|ferry", "tickets?"),
    ),
  ],
  ["FEES", /\b(fees?|charges?|commission|pos)\b/],
  ["ELECTRICITY", /\b(light(?! ?bulbs?)|nepa|phcn|electricity|electric|prepaid|postpaid|meter|token|power(?! ?banks?)|disco|ekedc|ikedc|aedc|phed|eedc|ibedc|kedco)\b/],
  ["WATER", /\b(water|borehole|tanker)\b/],
  ["DATA_AIRTIME", /\b(data|airtime|recharge|recharged|recharge card|top ?up|internet|wifi|wi fi|mifi|broadband|router|mtn|glo|airtel|9mobile|etisalat|spectranet|starlink)\b/],
  ["UTILITIES", /\b(gas|diesel|fuel|petrol|pms|kerosene|kero|charcoal|fire ?wood|coal|lpg)\b/],
  ["EQUIPMENT", /\b(equipment|machines?|freezer|fridge|blender|oven|generator|stove|cylinder|cooler|scale|mixer|tools?|laptop|phone|pots?)\b/],
  ["TRANSPORT", /\b(transport|keke|okada|bike|uber|bolt|bus|danfo|korope|taxi|cab|fare|ferry|train|flight)\b/],
  [
    "SUPPLIES",
    new RegExp(
      SELLING +
        String.raw`.*\b(supplies|cleaning|cleaner|soap|detergent|omo|bleach|hypo|jik|disinfectant|saniti[sz]er|tissue|toilet rolls?|brooms?|mops?|sponges?|stationery|pens?|biros?|receipt (book|booklet)s?|exercise books?|notebooks?|printing|paper|ink|tape|gloves|nose ?masks?|bulbs?|batter(y|ies)|insecticide|candles?|matches|towels?|(waste )?bins?)\b`,
    ),
  ],
  [
    "STOCK",
    /\b(ingredients?|stock|restock(ed)?|goods|materials?|produce|wholesale|market|foodstuffs?|rice|beans|garri|oil|tomato(es)?|pepper|onions?|yam|flour|sugar|meat|chicken|fish|eggs?|bread|drinks|spices?|vegetables|fabric|hair)\b/,
  ],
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
