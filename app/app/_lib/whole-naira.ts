/**
 * A daily figure ("safe to spend today", "₦X a day") in whole naira, rounded DOWN: ₦2,857.14 shows as ₦2,857, never a
 * little more than there is. Matches the Android app's `wholeNaira`. Only for figures split over days; a period's
 * remainder and day totals (sums of real entries) stay exact.
 */
export const wholeNaira = (kobo: number): number => Math.floor(kobo / 100) * 100;

/** Home's and Insights' "safe to spend today": never below zero, whole naira, rounded down. */
export const safeTodayKobo = (leftTodayKobo: number | null): number | null => (leftTodayKobo === null ? null : wholeNaira(Math.max(0, leftTodayKobo)));
