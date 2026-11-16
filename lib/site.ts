/**
 * The public address of the website, for share previews, the sitemap and search engines. Set NEXT_PUBLIC_SITE_URL in production
 * (for example https://pennyplan.app); otherwise it falls back to the app's own base address, Vercel's production address, then local.
 */
export function siteUrl(): URL {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined;
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_BASE_URL || vercel || "http://localhost:3987";
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3987");
  }
}

/** Pages anyone (and any search engine) may see. Everything else is private or personal and stays out of search. */
export const PUBLIC_PATHS = ["/", "/faq", "/guides", "/guides/track-ajo-esusu", "/guides/budget-on-a-daily-income", "/guides/track-and-pay-off-debt", "/guides/stop-running-out-of-money-before-month-end", "/privacy", "/terms"] as const;

export const SITE_NAME = "PennyPlan";
export const SITE_TITLE = "PennyPlan: the money diary app that listens";
export const SITE_DESCRIPTION = "Type it, say it in Pidgin, or forward your bank alert. Every naira from your bank, wallet, cash and ajo in one simple diary. Free, works offline, and we never hold your money.";
