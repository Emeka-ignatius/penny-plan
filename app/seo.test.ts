import { describe, expect, it } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

describe("search engines", () => {
  it("are kept out of the signed-in app, the API and one-time links", () => {
    const rule = [robots().rules].flat()[0];
    expect(rule.disallow).toEqual(expect.arrayContaining(["/app", "/api/", "/w/", "/sign-in"]));
  });

  it("are pointed at the sitemap, which lists only the public pages", () => {
    expect(robots().sitemap).toMatch(/\/sitemap\.xml$/);
    const paths = sitemap().map((p) => new URL(p.url).pathname);
    expect(paths).toEqual(["/", "/faq", "/guides", "/guides/track-ajo-esusu", "/guides/budget-on-a-daily-income", "/guides/track-and-pay-off-debt", "/guides/stop-running-out-of-money-before-month-end", "/privacy", "/terms"]);
  });
});

describe("the guides", () => {
  it("are all in the sitemap, so none is published without being found", async () => {
    const { GUIDES } = await import("@/lib/guides");
    const listed = new Set(sitemap().map((p) => new URL(p.url).pathname));
    for (const g of GUIDES) expect(listed.has(`/guides/${g.slug}`)).toBe(true);
  });

  it("only link to guides that exist, and each has a description of a searchable length", async () => {
    const { GUIDES, guideBySlug } = await import("@/lib/guides");
    for (const g of GUIDES) {
      expect(g.related.every((s) => guideBySlug(s))).toBe(true);
      expect(g.description.length).toBeGreaterThan(70);
      expect(g.description.length).toBeLessThan(200);
    }
  });
});
