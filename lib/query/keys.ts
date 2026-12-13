/**
 * Every TanStack Query key in the app, in one place. Anything computed from the person's entries sits under
 * "derived": after an entry is sent, one `invalidateQueries({ queryKey: keys.derived })` refreshes all of it.
 */
export const keys = {
  me: ["me"] as const,
  categories: ["categories"] as const,
  categoryList: ["categories", "list"] as const,
  accounts: ["accounts"] as const,
  whatsapp: ["whatsapp"] as const,
  notificationPrefs: ["notification-prefs"] as const,
  consents: ["consents"] as const,
  passkeys: ["passkeys"] as const,
  derived: ["derived"] as const,
  safeToSpend: ["derived", "safe-to-spend"] as const,
  budgets: ["derived", "budgets"] as const,
  budgetActivity: ["derived", "budget-activity"] as const,
  budgetHistory: (period: string, periods: number, categoryId: string | null) => ["derived", "budget-history", period, periods, categoryId] as const,
  weekdayPattern: (type: string, weeks: number, categoryId: string | null) => ["derived", "weekday-pattern", type, weeks, categoryId] as const,
  summary: (period: string) => ["derived", "summary", period] as const,
  weekSummary: ["derived", "summary", "week"] as const,
  habits: ["derived", "habits"] as const,
  /** the business itself (its name and whether it is turned on): a setting, not worked out from entries */
  business: ["business"] as const,
  /** the business's numbers are worked out from entries, so they sit under "derived" and refresh with everything else */
  businessSummary: (period: string) => ["derived", "business", "summary", period] as const,
  businessEntries: (period: string, kind: string | null) => ["derived", "business", "entries", period, kind] as const,
  survey: ["survey"] as const,
  adminOverview: (days: number) => ["admin", "overview", days] as const,
  adminSurvey: ["admin", "survey"] as const,
  adminNotice: ["admin", "notice"] as const,
  adminResponses: (source: string, onlyWithText: boolean) => ["admin", "responses", source, onlyWithText] as const,
  weeklyDigest: ["derived", "weekly-digest"] as const,
  recaps: ["derived", "recaps"] as const,
  recap: (period: string) => ["derived", "recaps", period] as const,
};
