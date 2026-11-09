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
    expect(paths).toEqual(["/", "/faq", "/privacy", "/terms"]);
  });
});
