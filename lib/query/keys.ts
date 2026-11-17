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
  survey: ["survey"] as const,
  adminOverview: (days: number) => ["admin", "overview", days] as const,
  adminSurvey: ["admin", "survey"] as const,
  adminResponses: (source: string, onlyWithText: boolean) => ["admin", "responses", source, onlyWithText] as const,
  weeklyDigest: ["derived", "weekly-digest"] as const,
  recaps: ["derived", "recaps"] as const,
  recap: (period: string) => ["derived", "recaps", period] as const,
};
