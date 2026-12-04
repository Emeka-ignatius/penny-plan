import { GUIDES } from "@/lib/guides";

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

/**
 * Pages anyone (and any search engine) may see. Everything else is private or personal and stays out of search.
 * Guide pages come from GUIDES, so publishing a guide puts it in the sitemap and llms.txt with no second list to update.
 */
export const PUBLIC_PATHS: string[] = ["/", "/faq", "/guides", ...GUIDES.map((g) => `/guides/${g.slug}`), "/privacy", "/terms"];

/**
 * Public profiles that belong to PennyPlan (X, Instagram, TikTok, LinkedIn, YouTube, Facebook, Wikidata...). They go into the
 * Organization data as `sameAs`, which is how search engines and AI assistants confirm that these accounts and this site are the
 * same brand. Add a full https URL only for an account PennyPlan actually runs.
 */
export const SOCIAL_PROFILES: string[] = [];

export const SUPPORT_EMAIL = "support@pennyplan.com.ng";

export const SITE_NAME = "PennyPlan";
export const SITE_TITLE = "PennyPlan: the money diary app that listens";
export const SITE_DESCRIPTION = "Type it, say it in Pidgin, or forward your bank alert. Every naira from your bank, wallet, cash and ajo in one simple diary. Free, works offline, and we never hold your money.";
