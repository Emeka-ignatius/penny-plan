import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { segmentClass, selectedChipClass, selectedChoiceClass, selectedCostTileClass, selectedTileClass } from "./selected";

/**
 * Owner decision 29 Dec 2026 (DESIGN.md, Colors, Dark-mode rules): in dark every selected chip, segment and choice tile
 * is the navy block with on-navy text and the selected-border; light keeps today's look.
 */
const words = (s: string) => s.split(/\s+/).filter(Boolean);
const light = (s: string) => words(s).filter((w) => !w.startsWith("dark:"));
const dark = (s: string) => words(s).filter((w) => w.startsWith("dark:"));

describe("selected look (owner decision, 29 Dec 2026)", () => {
  it.each([
    ["tile", selectedTileClass],
    ["choice", selectedChoiceClass],
    ["chip", selectedChipClass],
    ["cost tile", selectedCostTileClass],
  ])("a selected %s is navy with on-navy text and the selected border in dark", (_, cls) => {
    expect(dark(cls)).toEqual(expect.arrayContaining(["dark:bg-pp-navy", "dark:text-pp-on-navy", "dark:border-pp-selected-border"]));
  });

  it("large tiles take the 2px border and turn the category icon on-navy in dark", () => {
    expect(dark(selectedTileClass)).toEqual(expect.arrayContaining(["dark:border-2", "dark:[--pp-cat-tile-fg:var(--pp-on-navy)]"]));
  });

  it("a selected segment is navy with on-navy text, the selected border and no shadow in dark", () => {
    expect(dark(segmentClass)).toEqual(
      expect.arrayContaining(["dark:data-[state=on]:bg-pp-navy", "dark:data-[state=on]:text-pp-on-navy", "dark:data-[state=on]:border-pp-selected-border", "dark:data-[state=on]:shadow-none"]),
    );
  });

  it("light keeps today's look", () => {
    expect(light(selectedTileClass)).toEqual(["border-pp-brand", "bg-pp-brand-container", "text-pp-on-brand-container"]);
    expect(light(selectedChoiceClass)).toEqual(["border-pp-brand", "bg-pp-brand-container", "text-pp-on-brand-container"]);
    expect(light(selectedChipClass)).toEqual(["bg-primary", "text-primary-foreground"]);
    expect(light(segmentClass)).toEqual(["text-muted-foreground", "data-[state=on]:bg-background", "data-[state=on]:text-foreground", "data-[state=on]:shadow-sm"]);
  });

  it("uses tokens only, never a hex value", () => {
    for (const cls of [selectedTileClass, selectedChoiceClass, selectedChipClass, segmentClass]) expect(cls).not.toMatch(/#[0-9A-Fa-f]{3,8}/);
  });

  it.each([
    ["app/app/_components/entries/category-grid.tsx", "selectedTileClass"],
    ["app/app/_components/entries/add/quick-categories.tsx", "selectedTileClass"],
    ["app/app/_components/entries/business-sheet-parts.tsx", "selectedCostTileClass"],
    ["app/app/budgets/_components/budget-sheet.tsx", "selectedTileClass"],
    ["app/app/settings/_components/parts.tsx", "selectedChoiceClass"],
    ["app/app/_components/entries/add/channel-chips.tsx", "selectedChipClass"],
    ["app/app/_components/entries/add/when-picker.tsx", "selectedChipClass"],
    ["components/segmented-control.tsx", "segmentClass"],
  ])("%s uses %s", (file, name) => {
    const src = readFileSync(file, "utf8");
    expect(src).toContain(`import { ${name} } from "@/lib/theme/selected"`);
    // the old dark look (orange fill kept, only the border added) must not come back
    expect(src).not.toContain("text-pp-on-brand-container dark:border-2 dark:border-pp-selected-border\"");
    expect(src).not.toContain("data-[state=on]:bg-background");
  });

  it("the category icon reads the on-navy override", () => {
    expect(readFileSync("components/category-icons.tsx", "utf8")).toContain("var(--pp-cat-tile-fg, ");
  });
});
