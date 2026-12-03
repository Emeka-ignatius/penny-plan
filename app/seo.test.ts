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

describe("AI answer engines", () => {
  it("are let in by name, and kept out of the same private paths as everyone else", async () => {
    const { AI_CRAWLERS } = await import("./robots");
    const rules = [robots().rules].flat();
    const ai = rules.find((r) => [r.userAgent].flat().includes("OAI-SearchBot"));
    expect([ai?.userAgent].flat()).toEqual(AI_CRAWLERS);
    expect(ai?.disallow).toEqual(rules[0].disallow);
  });

  it("get an llms.txt that links every guide and the full-text version", async () => {
    const { llmsTxt, llmsFullTxt } = await import("@/lib/llms");
    const { GUIDES } = await import("@/lib/guides");
    const txt = llmsTxt();
    expect(txt.startsWith("# PennyPlan\n\n> ")).toBe(true);
    for (const g of GUIDES) expect(txt).toContain(`/guides/${g.slug})`);
    expect(txt).toContain("/llms-full.txt");
    expect(txt).toMatch(/never holds, moves, collects, saves or lends money/);
    const full = llmsFullTxt();
    for (const g of GUIDES) expect(full).toContain(`# ${g.title}`);
    expect(full).toContain("### Is PennyPlan free?");
  });
});

describe("the sitemap dates", () => {
  it("give each guide its last real change, and leave pages without a known date undated", async () => {
    const { GUIDES } = await import("@/lib/guides");
    const byPath = new Map(sitemap().map((p) => [new URL(p.url).pathname, p]));
    for (const g of GUIDES) expect(byPath.get(`/guides/${g.slug}`)?.lastModified).toBe(g.updated ?? g.published);
    expect(byPath.get("/privacy")?.lastModified).toBeUndefined();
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
