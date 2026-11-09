import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Search engines may read the public pages only. The signed-in app, the API and one-time links are never indexed. */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl().origin;
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/api/", "/w/", "/sign-in", "/sign-out", "/unsubscribe"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
