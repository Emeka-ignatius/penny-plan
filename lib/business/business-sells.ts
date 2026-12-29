/**
 * What a business sells (B2-SetupBusiness "What you sell"), and the sale suggestions each one brings to the Add sheet's
 * "What was sold" chips (B1-AddSale). Owner decision, 29 Dec 2026: picking one is required when a business is set up; a person
 * who doesn't see theirs picks Other, which brings no suggestions. Mirrors the API's `BusinessSells` enum, which decides.
 *
 * Shared with the phone app byte-identical (`pnpm shared:pull` in penny-plan-mobile): change it here only.
 * The names below are English; they are display words, so they go through the language system like any other line.
 */
export const BUSINESS_SELLS = ["FOOD", "FASHION", "BEAUTY", "PHONES_GADGETS", "PROVISIONS", "SERVICES", "OTHER"] as const;
export type BusinessSells = (typeof BUSINESS_SELLS)[number];

export const isBusinessSells = (v: unknown): v is BusinessSells => typeof v === "string" && (BUSINESS_SELLS as readonly string[]).includes(v);

/** The chip names, in the artboard's order. */
export const SELLS_NAME: Record<BusinessSells, string> = {
  FOOD: "Food",
  FASHION: "Fashion",
  BEAUTY: "Beauty",
  PHONES_GADGETS: "Phones & gadgets",
  PROVISIONS: "Provisions",
  SERVICES: "Services",
  OTHER: "Other",
};

/**
 * Starting suggestions for "What was sold", most common first. The sheet shows the person's own recent items before these,
 * and "+ New item" always stays, so a list never limits what can be logged.
 */
export const SALE_SUGGESTIONS: Record<BusinessSells, readonly string[]> = {
  FOOD: ["Jollof rice", "Fried rice", "Small chops", "Shawarma", "Meat pie", "Puff-puff", "Drinks", "Takeaway packs"],
  FASHION: ["Clothes", "Shoes", "Bags", "Ankara fabric", "Tailoring", "Jewellery", "Caps", "Belts"],
  BEAUTY: ["Hair braiding", "Wig", "Makeup", "Nails", "Skincare", "Perfume", "Barbing", "Lashes"],
  PHONES_GADGETS: ["Phone", "Charger", "Earpiece", "Phone case", "Screen guard", "Repair", "Power bank", "Airtime & data"],
  PROVISIONS: ["Rice", "Beans", "Garri", "Noodles", "Sugar", "Milk", "Oil", "Soft drinks"],
  SERVICES: ["Service fee", "Delivery", "Repair", "Consultation", "Cleaning", "Design work", "Lessons", "Printing"],
  OTHER: [],
};

/** The suggestions for a business, or none when it hasn't said what it sells yet. */
export const saleSuggestions = (sells: BusinessSells | null | undefined): readonly string[] => (sells ? SALE_SUGGESTIONS[sells] : []);
