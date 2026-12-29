/**
 * The setup paths (docs/business_v1/SPEC_BUSINESS_ONBOARDING.md sections 3, 4 and 6), kept apart from the screens so they can be
 * tested: which screens each answer to "What will you use PennyPlan for?" leads to, where someone who left comes back, and what the
 * app should treat the person as, given that answer and whether their business is on.
 */
export type UseFor = "PERSONAL" | "BUSINESS" | "BOTH";

/** name: name, language, the question · business: your business (and what it sells) · channels: where money lives (personal) or where sales and costs go (business only) · money: your own money (Both) · first / sale: log the first one */
export type SetupScreen = "name" | "income" | "channels" | "first" | "business" | "money" | "sale";

const SCREENS: Record<UseFor, SetupScreen[]> = {
  PERSONAL: ["name", "income", "channels", "first"],
  BUSINESS: ["name", "business", "channels", "sale"],
  BOTH: ["name", "business", "money", "sale"],
};

/** Never more than four screens (DESIGN.md). Not asked yet: the personal ones. */
export const setupScreens = (useFor: UseFor | null | undefined): SetupScreen[] => SCREENS[useFor ?? "PERSONAL"];

/**
 * The screen (counted from 1) to open for someone who has not finished. `stamp` means their setup is in fact complete (a
 * business-only person whose business was made) and only the "finished" mark still has to be saved.
 */
export function resumeAt({ useFor, hasBusiness }: { useFor: UseFor | null | undefined; hasBusiness: boolean }): { step: number; stamp: boolean } {
  if (!useFor || useFor === "PERSONAL") return { step: 1, stamp: false };
  if (!hasBusiness) return { step: 2, stamp: false };
  return { step: 3, stamp: useFor === "BUSINESS" }; // business only: where sales and costs go (then the first sale) · both: their own money
}

/** What to treat the person as. With no business on (never made, or turned off), everyone is personal. */
export function effectiveUse(useFor: UseFor | null | undefined, businessOn: boolean): "personal" | "business" | "both" {
  if (!businessOn) return "personal";
  return useFor === "BUSINESS" ? "business" : "both";
}
