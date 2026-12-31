"use client";

import { ArrowDownToLine, ArrowUpFromLine, Bike, CircleEllipsis, CirclePercent, Droplet, Flame, Hammer, KeyRound, Megaphone, Package, PackageX, ShoppingBag, SprayCan, Store, Ticket, Truck, UsersRound, Wifi, Wrench, Zap, type LucideIcon } from "lucide-react";
import type { BusinessCategory, BusinessKind } from "@/lib/business/business-fields";

/**
 * How a business entry looks (B1-AddCost's tiles, the B1-BusinessHome / B1-BusinessActivity rows), the same as the phone app: an icon
 * in a category colour on a 12% tint (DESIGN.md, Iconography, Business). Stock and Packaging indigo (cost of goods), Spoilage orange,
 * Transport and Delivery blue, Rent, Gas & fuel, Light & power and Water teal, Data & airtime and Marketing violet, Staff pink, Supplies
 * amber, Equipment, Repairs, Fees, Levies and Other slate. A sale is the green shop, money put in teal (arrow in), money taken out
 * slate (arrow out).
 */
export interface BusinessVisual {
  icon: LucideIcon;
  /** a CSS colour token */
  colour: string;
}

export const COST_VISUALS: Record<BusinessCategory, BusinessVisual> = {
  STOCK: { icon: Package, colour: "var(--pp-cat-shopping)" },
  PACKAGING: { icon: ShoppingBag, colour: "var(--pp-cat-shopping)" },
  SPOILAGE: { icon: PackageX, colour: "var(--pp-cat-food)" },
  TRANSPORT: { icon: Truck, colour: "var(--pp-cat-transport)" },
  DELIVERY: { icon: Bike, colour: "var(--pp-cat-transport)" },
  RENT: { icon: KeyRound, colour: "var(--pp-cat-bills)" },
  STAFF: { icon: UsersRound, colour: "var(--pp-cat-given)" },
  UTILITIES: { icon: Flame, colour: "var(--pp-cat-bills)" },
  ELECTRICITY: { icon: Zap, colour: "var(--pp-cat-bills)" },
  WATER: { icon: Droplet, colour: "var(--pp-cat-bills)" },
  DATA_AIRTIME: { icon: Wifi, colour: "var(--pp-cat-airtime)" },
  EQUIPMENT: { icon: Wrench, colour: "var(--pp-cat-charges)" },
  REPAIRS: { icon: Hammer, colour: "var(--pp-cat-charges)" },
  SUPPLIES: { icon: SprayCan, colour: "var(--pp-cat-ajo)" },
  MARKETING: { icon: Megaphone, colour: "var(--pp-cat-airtime)" },
  FEES: { icon: CirclePercent, colour: "var(--pp-cat-charges)" },
  LEVIES: { icon: Ticket, colour: "var(--pp-cat-charges)" },
  OTHER: { icon: CircleEllipsis, colour: "var(--pp-cat-charges)" },
};

/**
 * The order of the cost tiles (B1-AddCost; owner, 29 Dec 2026), four to a row: the everyday costs first, Other always last. Stock,
 * Packaging, Transport, Delivery & dispatch · Gas & fuel, Light & power, Data & airtime, Rent · Staff, Repairs, Equipment, Supplies ·
 * Marketing, Water, Levies & tax, Fees · Spoilage, Other.
 */
export const COST_TILE_ORDER: readonly BusinessCategory[] = [
  "STOCK",
  "PACKAGING",
  "TRANSPORT",
  "DELIVERY",
  "UTILITIES",
  "ELECTRICITY",
  "DATA_AIRTIME",
  "RENT",
  "STAFF",
  "REPAIRS",
  "EQUIPMENT",
  "SUPPLIES",
  "MARKETING",
  "WATER",
  "LEVIES",
  "FEES",
  "SPOILAGE",
  "OTHER",
];

export const KIND_VISUALS: Record<Exclude<BusinessKind, "COST">, BusinessVisual> = {
  SALE: { icon: Store, colour: "var(--pp-income)" },
  CAPITAL_IN: { icon: ArrowDownToLine, colour: "var(--pp-cat-bills)" },
  OWNER_DRAW: { icon: ArrowUpFromLine, colour: "var(--pp-cat-charges)" },
};

export const businessVisual = (e: { businessKind?: BusinessKind | null; businessCategory?: BusinessCategory | null }): BusinessVisual =>
  e.businessKind === "COST" || !e.businessKind ? COST_VISUALS[e.businessCategory ?? "OTHER"] : KIND_VISUALS[e.businessKind];

/**
 * The rounded icon square. Its size is fixed in style and it never shrinks (`flex: none`), so a squeezed tile or row can never narrow
 * the grey square around the icon (owner, 29 Dec 2026: the cost tiles' squares looked squashed). Decorative: the words say what it is.
 */
export function BusinessIcon({ visual, size = 40, radius = "md" }: { visual: BusinessVisual; size?: number; radius?: "sm" | "md" }) {
  const Icon = visual.icon;
  return (
    <span
      aria-hidden="true"
      className={radius === "sm" ? "inline-flex items-center justify-center rounded-pp-sm" : "inline-flex items-center justify-center rounded-pp-md"}
      style={{
        width: size,
        height: size,
        minWidth: size,
        flex: "none",
        background: `color-mix(in srgb, ${visual.colour} var(--pp-cat-tile-mix), transparent)`,
        color: `var(--pp-cat-tile-fg, color-mix(in srgb, ${visual.colour} var(--pp-cat-icon-mix), var(--pp-ink)))`,
      }}
    >
      <Icon size={Math.round(size * 0.56)} strokeWidth={1.75} />
    </span>
  );
}
