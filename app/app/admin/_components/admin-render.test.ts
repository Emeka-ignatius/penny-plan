import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DailyColumnsView, RankedBars, StatTile } from "./charts";

const noop = () => undefined;
const days = [
  { date: "2026-11-15", count: 0 },
  { date: "2026-11-16", count: 2 },
  { date: "2026-11-17", count: 8 },
];
const draw = (over: Partial<Parameters<typeof DailyColumnsView>[0]> = {}) => renderToStaticMarkup(createElement(DailyColumnsView, { days, table: false, at: null, onTable: noop, onAt: noop, ...over }));

describe("a headline number", () => {
  it("shows the label, the figure and the note", () => {
    const html = renderToStaticMarkup(createElement(StatTile, { label: "People", value: "120", note: "33%" }));
    expect(html).toContain("People");
    expect(html).toContain("120");
    expect(html).toContain("33%");
  });
});

describe("ranked bars", () => {
  const rows = [
    { key: "a", label: "Voice note", value: 8 },
    { key: "b", label: "In the app", value: 2 },
    { key: "c", label: "Receipt or alert", value: 0 },
  ];
  const html = renderToStaticMarkup(createElement(RankedBars, { rows, total: 10, label: "How people log" }));

  it("draws every answer, including the one nobody picked, with its number and share", () => {
    expect(html).toContain("Voice note");
    expect(html).toContain("Receipt or alert");
    expect(html).toContain("80%");
    expect(html).toContain("20%");
    expect(html).toContain("0%");
  });

  it("scales the longest bar to the full width, the others to their share, and nothing for zero", () => {
    expect(html).toContain("width:100%");
    expect(html).toContain("width:25%");
    expect(html).toContain("width:0%");
  });

  it("keeps a bar to 20px high with a rounded tip, and names the list", () => {
    expect(html).toContain("h-5");
    expect(html).toContain("rounded-r-[4px]");
    expect(html).toContain('aria-label="How people log"');
  });

  it("shows plain counts with no share when there is no whole", () => {
    const plain = renderToStaticMarkup(createElement(RankedBars, { rows, label: "Features" }));
    expect(plain).not.toContain("80%");
    expect(plain).toContain(">8<");
  });
});

describe("sign-ups each day", () => {
  it("reads out the busiest day and the total until a day is touched", () => {
    const html = draw();
    expect(html).toContain("Busiest: 17 Nov, 8");
    expect(html).toContain("10 in total");
  });

  it("reads out the day that is touched", () => {
    expect(draw({ at: 1 })).toContain("16 Nov: 2 sign-ups");
    expect(draw({ at: 2 })).toContain("17 Nov: 8 sign-ups");
  });

  it("says 'sign-up' for one, and draws no bar for a quiet day", () => {
    const html = draw({ days: [{ date: "2026-11-16", count: 1 }, { date: "2026-11-17", count: 0 }], at: 0 });
    expect(html).toContain("16 Nov: 1 sign-up ");
    expect(html).not.toContain("1 sign-ups");
    expect(html).toContain("height:0%");
  });

  it("gives every day in the table view, newest first", () => {
    const html = draw({ table: true });
    expect(html).toContain("<table");
    expect(html.indexOf("17 Nov")).toBeLessThan(html.indexOf("15 Nov"));
    expect(html).toContain("View as a chart");
  });

  it("offers the table from the chart", () => {
    expect(draw()).toContain("View as a table");
  });
});
