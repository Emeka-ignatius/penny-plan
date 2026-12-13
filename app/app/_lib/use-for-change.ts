import type { UseFor } from "./onboarding-path";

export type BusinessNow = "none" | "on" | "paused";

export type UseForChange =
  /** save the answer and nothing else */
  | { kind: "save"; useFor: UseFor }
  /** no business yet: open "I run a business"; the answer is saved only once the business exists */
  | { kind: "create"; useFor: "BUSINESS" | "BOTH" }
  /** the business is turned off: ask before turning it on again */
  | { kind: "ask-resume"; useFor: "BUSINESS" | "BOTH" }
  /** choosing "My spending" with the business on: ask whether to turn it off too ("Keep it on" means Both) */
  | { kind: "ask-off" };

/** What choosing an answer in Settings leads to (SPEC_BUSINESS_ONBOARDING section 6). Nothing here ever deletes anything. */
export function planUseForChange(choice: UseFor, business: BusinessNow): UseForChange {
  if (choice === "PERSONAL") return business === "on" ? { kind: "ask-off" } : { kind: "save", useFor: "PERSONAL" };
  if (business === "none") return { kind: "create", useFor: choice };
  if (business === "paused") return { kind: "ask-resume", useFor: choice };
  return { kind: "save", useFor: choice };
}
