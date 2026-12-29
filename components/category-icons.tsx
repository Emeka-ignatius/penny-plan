import {
  Backpack,
  BadgePercent,
  Bike,
  Boxes,
  BusFront,
  Briefcase,
  CarTaxiFront,
  CircleEllipsis,
  CirclePlus,
  CookingPot,
  Gift,
  HandCoins,
  HandHeart,
  Handshake,
  HeartHandshake,
  KeyRound,
  MapPinned,
  Pill,
  PlugZap,
  Route,
  ShoppingBasket,
  SmartphoneCharging,
  Store,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

/**
 * One story-telling icon per category, and no icon is used for two meanings (DESIGN.md, Iconography).
 * The API's own `icon` strings are generic and repeat, so the web chooses by category KEY instead.
 * Colours are the category tokens from DESIGN.md; the tile tints them at 12%.
 */
type Colour = "food" | "transport" | "airtime" | "given" | "bills" | "ajo" | "shopping" | "charges" | "income";

interface Visual {
  icon: LucideIcon;
  colour: Colour;
}

export const CATEGORY_VISUALS: Record<string, Visual> = {
  food: { icon: CookingPot, colour: "food" },
  transport: { icon: Route, colour: "transport" },
  transport_bus: { icon: BusFront, colour: "transport" },
  transport_keke: { icon: CarTaxiFront, colour: "transport" },
  transport_okada: { icon: Bike, colour: "transport" },
  transport_ride_hailing: { icon: MapPinned, colour: "transport" },
  airtime_data: { icon: SmartphoneCharging, colour: "airtime" },
  money_given: { icon: HandCoins, colour: "given" },
  money_given_family: { icon: UsersRound, colour: "given" },
  money_given_gifts: { icon: Gift, colour: "given" },
  religious_giving: { icon: HandHeart, colour: "given" },
  pos_bank_charges: { icon: BadgePercent, colour: "charges" },
  ajo_contributions: { icon: Handshake, colour: "ajo" },
  rent: { icon: KeyRound, colour: "bills" },
  utilities: { icon: PlugZap, colour: "bills" },
  health: { icon: Pill, colour: "bills" },
  school_fees: { icon: Backpack, colour: "shopping" },
  business_stock: { icon: Boxes, colour: "shopping" },
  shopping: { icon: ShoppingBasket, colour: "shopping" },
  other_expense: { icon: CircleEllipsis, colour: "charges" },
  salary_wages: { icon: Briefcase, colour: "income" },
  business_sales: { icon: Store, colour: "income" },
  gifts_received: { icon: HeartHandshake, colour: "income" },
  other_income: { icon: CirclePlus, colour: "income" },
};

const COLOUR_VAR: Record<Colour, string> = {
  food: "var(--pp-cat-food)",
  transport: "var(--pp-cat-transport)",
  airtime: "var(--pp-cat-airtime)",
  given: "var(--pp-cat-given)",
  bills: "var(--pp-cat-bills)",
  ajo: "var(--pp-cat-ajo)",
  shopping: "var(--pp-cat-shopping)",
  charges: "var(--pp-cat-charges)",
  income: "var(--pp-income)",
};

/** The colour token a category is drawn in (charts and breakdown bars). */
export const colourVarFor = (categoryId: string | null | undefined, type: "EXPENSE" | "INCOME"): string => COLOUR_VAR[visualFor(categoryId, type).colour];

/** Built-in categories have ids like "cat_food". Custom ones do not, and get the plain "other" look. */
export const categoryKeyFromId = (id: string | null | undefined): string | null => (id && id.startsWith("cat_") ? id.slice(4) : null);

export function visualFor(categoryId: string | null | undefined, type: "EXPENSE" | "INCOME"): Visual {
  const key = categoryKeyFromId(categoryId);
  return (key && CATEGORY_VISUALS[key]) || CATEGORY_VISUALS[type === "INCOME" ? "other_income" : "other_expense"];
}

/** The 40px rounded-square tile: the icon in the category colour on a 12% tint. Always shown next to the name. */
export function CategoryTile({ categoryId, type, size = 40 }: { categoryId: string | null | undefined; type: "EXPENSE" | "INCOME"; size?: number }) {
  const { icon: Icon, colour } = visualFor(categoryId, type);
  const c = COLOUR_VAR[colour];
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-pp-md"
      style={{ width: size, height: size, background: `color-mix(in srgb, ${c} var(--pp-cat-tile-mix), transparent)`, color: `var(--pp-cat-tile-fg, color-mix(in srgb, ${c} var(--pp-cat-icon-mix), var(--pp-ink)))` }}
    >
      <Icon size={Math.round(size * 0.6)} strokeWidth={1.75} />
    </span>
  );
}
