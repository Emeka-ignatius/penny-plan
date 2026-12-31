import type { components } from "@/lib/api/schema";

/**
 * The rules for an entry that belongs to the person's business (docs/business_v1/SPEC_BUSINESS.md sections 4 and 5), a mirror of the
 * API's `src/modules/ledger/business-fields.ts` and `owner-draw.ts`. Checked on the phone first, so a mistake is caught before it
 * reaches the outbox; the API checks the same things again and is the one that decides.
 */
export type BusinessKind = NonNullable<components["schemas"]["EntryResponse"]["businessKind"]>;
export type BusinessCategory = NonNullable<components["schemas"]["EntryResponse"]["businessCategory"]>;

export const BUSINESS_KINDS: readonly BusinessKind[] = ["SALE", "COST", "CAPITAL_IN", "OWNER_DRAW"];
/** The API's order (its enum). The Cost tab shows them in its own order (COST_TILE_ORDER); this is the list of what the API accepts. */
export const BUSINESS_CATEGORIES: readonly BusinessCategory[] = ["STOCK", "PACKAGING", "SPOILAGE", "TRANSPORT", "DELIVERY", "RENT", "STAFF", "UTILITIES", "ELECTRICITY", "WATER", "DATA_AIRTIME", "EQUIPMENT", "REPAIRS", "SUPPLIES", "MARKETING", "FEES", "LEVIES", "OTHER"];

/** Money in or out is decided by the kind: a sale and money put in are money in; a cost and money taken out are money out. */
export const TYPE_FOR_KIND: Record<BusinessKind, "EXPENSE" | "INCOME"> = { SALE: "INCOME", CAPITAL_IN: "INCOME", COST: "EXPENSE", OWNER_DRAW: "EXPENSE" };

/** The built-in category of the personal money that comes from taking money out of the business. Only the app writes it. */
export const FROM_MY_BUSINESS_CATEGORY_ID = "cat_from_my_business";

export interface BusinessFields {
  type: "EXPENSE" | "INCOME";
  businessKind?: BusinessKind | null;
  businessCategory?: BusinessCategory | null;
}

/** What is not right about the business fields of one entry, in plain words. Empty when they are fine. */
export function businessProblems(e: BusinessFields): string[] {
  if (!e.businessKind) return e.businessCategory ? ["Only a business cost has a business category."] : [];
  const problems: string[] = [];
  if (e.type !== TYPE_FOR_KIND[e.businessKind]) problems.push(TYPE_FOR_KIND[e.businessKind] === "INCOME" ? "This kind of business entry is money coming in." : "This kind of business entry is money going out.");
  if (e.businessKind === "COST" && !e.businessCategory) problems.push("Choose what the business cost was for.");
  if (e.businessKind !== "COST" && e.businessCategory) problems.push("Only a business cost has a business category.");
  return problems;
}

/** Flips bits in the last 12 hex digits (the part of an id with no version or variant bits), so the result is still a valid id. */
// (BigInt(...) rather than a literal: the web build targets ES2017)
const PAIR_MASK = BigInt("0x5ca1ab1e0d0d");

/**
 * The id of the personal income entry that sits beside a business withdrawal, from the withdrawal's id, and the withdrawal's id from
 * the twin's: the same function both ways, and the same one the API uses, so a withdrawal made on this phone and the one the server
 * keeps have the same twin.
 */
export function pairedEntryId(id: string): string {
  const lower = id.toLowerCase();
  const node = (BigInt(`0x${lower.slice(24)}`) ^ PAIR_MASK).toString(16).padStart(12, "0");
  return `${lower.slice(0, 24)}${node}`;
}

/** True for the personal income entry kept beside a business withdrawal. It is never edited or deleted on its own. */
export const isDrawTwin = (e: { categoryId: string | null }) => e.categoryId === FROM_MY_BUSINESS_CATEGORY_ID;
