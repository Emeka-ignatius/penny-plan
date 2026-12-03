import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { PUBLIC_PATHS, siteUrl } from "@/lib/site";

/** A guide's last real change, so search engines re-read it when it is revised (and not otherwise). */
const guideDates = new Map(GUIDES.map((g) => [`/guides/${g.slug}`, g.updated ?? g.published]));
const newestGuide = [...guideDates.values()].sort().at(-1);

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl().origin;
  return PUBLIC_PATHS.map((path) => {
    const lastModified = guideDates.get(path) ?? (path === "/guides" ? newestGuide : undefined);
    return {
      url: path === "/" ? base : `${base}${path}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: path === "/" ? "weekly" : path.startsWith("/guides") ? "monthly" : "yearly",
      priority: path === "/" ? 1 : path.startsWith("/guides") || path === "/faq" ? 0.7 : 0.3,
    };
  });
}
