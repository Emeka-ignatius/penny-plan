import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Search engines may read the public pages only. The signed-in app, the API and one-time links are never indexed. */
const PRIVATE = ["/app", "/api/", "/w/", "/sign-in", "/sign-out", "/unsubscribe"];

/**
 * AI answer engines, named on purpose. The `*` rule already lets them in; listing them makes the choice explicit, so nobody
 * "tidies" robots.txt into blocking the assistants (ChatGPT search, Perplexity, Claude, Gemini, Copilot, Apple) that now answer
 * "what is the best budget app in Nigeria?". Each gets the same private paths as everyone else.
 */
export const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl().origin;
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
