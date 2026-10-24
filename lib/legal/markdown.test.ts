import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderLegal } from "./markdown";

const html = (source: string) => renderToStaticMarkup(createElement(Fragment, null, ...renderLegal(source).blocks));

describe("renderLegal", () => {
  it("takes the title and turns headings, paragraphs, lists, bold and links into elements", () => {
    const source = "# Title\n\nHello **bold** [mail](mailto:a@b.c)\nsecond line\n\n## Part\n\n- one\n- two\n";
    expect(renderLegal(source).title).toBe("Title");
    const out = html(source);
    expect(out).toContain("<strong>bold</strong>");
    expect(out).toContain('href="mailto:a@b.c"');
    expect(out).toContain("Hello");
    expect(out).toContain("second line");
    expect(out).toContain("<h2");
    expect(out.match(/<li>/g)).toHaveLength(2);
  });

  it("renders both real policy files with a title, many sections and no leftover placeholders", async () => {
    const { readFileSync } = await import("node:fs");
    for (const file of ["PennyPlan Privacy Policy.md", "PennyPlan Terms of Service.md"]) {
      const source = readFileSync(`docs/v2/${file}`, "utf8");
      const doc = renderLegal(source);
      expect(doc.title).toMatch(/^PennyPlan/);
      expect(html(source).match(/<h2/g)!.length).toBeGreaterThan(8);
      expect(source).not.toMatch(/\\[|\[[A-Z ]{4,}\]/); // no [PLACEHOLDER] left in
    }
  });
});
