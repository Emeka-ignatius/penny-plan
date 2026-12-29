/**
 * The look of a selected option (DESIGN.md, Colors, "Dark-mode rules"). Owner decision 29 Dec 2026: in dark, every
 * selected chip, segment and choice tile is the navy block (`navy` + `on-navy` text and icon) with the `selected-border`
 * edge, as the designer's dark artboards draw it. Light is unchanged. Use these instead of writing the classes inline.
 */

/** A selected category / choice tile: soft orange in light; navy with a 2px selected border in dark. */
export const selectedTileClass =
  "border-pp-brand bg-pp-brand-container text-pp-on-brand-container dark:border-2 dark:border-pp-selected-border dark:bg-pp-navy dark:text-pp-on-navy dark:[--pp-cat-tile-fg:var(--pp-on-navy)]";

/**
 * A selected business cost tile (B1-AddCost, as the phone app draws it): a 2px navy edge on the sunken grey in light; the navy block
 * with the 2px selected border in dark, the icon on-navy.
 */
export const selectedCostTileClass =
  "border-2 border-pp-navy bg-pp-sunken dark:border-pp-selected-border dark:bg-pp-navy dark:text-pp-on-navy dark:[--pp-cat-tile-fg:var(--pp-on-navy)]";

/** A selected small choice tile (settings): as the tile, with the 1px selected border in dark. */
export const selectedChoiceClass =
  "border-pp-brand bg-pp-brand-container text-pp-on-brand-container dark:border-pp-selected-border dark:bg-pp-navy dark:text-pp-on-navy";

/** A selected chip that is orange in light (channel, when): navy with the 1px selected border in dark. */
export const selectedChipClass = "bg-primary text-primary-foreground dark:border-pp-selected-border dark:bg-pp-navy dark:text-pp-on-navy";

/** A segment of a segmented control (Radix data-state): the raised pill in light; navy with the 1px selected border in dark. */
export const segmentClass =
  "text-muted-foreground dark:border dark:border-transparent data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm dark:data-[state=on]:border-pp-selected-border dark:data-[state=on]:bg-pp-navy dark:data-[state=on]:text-pp-on-navy dark:data-[state=on]:shadow-none";
