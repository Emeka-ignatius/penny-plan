import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The signed-in app themes shadcn/ui from the PennyPlan tokens (app/globals.css). The shadcn variables are stored as
 * HSL, the tokens as hex, so this test converts and compares: change a token and forget the shadcn side, and it fails.
 */
const css = readFileSync("app/globals.css", "utf8").split("\r\n").join("\n");
const between = (start: string) => {
  const i = css.indexOf(start);
  if (i < 0) throw new Error(`missing block: ${start}`);
  return css.slice(i, css.indexOf("}", i));
};
const hexTokens = (block: string) => Object.fromEntries([...block.matchAll(/--(pp-[a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
const shadcnVars = (block: string) => [...block.matchAll(/--([a-z-]+):\s*([\d.]+) ([\d.]+)% ([\d.]+)%;\s*\/\* (pp-[a-z-]+) \*\//g)].map((m) => ({ name: m[1], h: +m[2], s: +m[3], l: +m[4], token: m[5] }));

function toHsl(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

const light = hexTokens(between("  :root {\n    --pp-canvas"));
const dark = { ...light, ...hexTokens(between("  .dark {\n    --pp-canvas")) };

describe.each([
  ["light", between("  .pp-app {"), light],
  ["dark", between("  .dark .pp-app,"), dark],
] as const)("shadcn theme (%s) matches the design tokens", (_name, block, tokens) => {
  const vars = shadcnVars(block);

  it("maps every shadcn colour the components use", () => {
    const names = vars.map((v) => v.name);
    for (const must of ["background", "foreground", "card", "primary", "primary-foreground", "secondary", "muted", "accent", "destructive", "border", "input", "ring"]) expect(names).toContain(must);
  });

  it("holds exactly the HSL of the token each variable points at", () => {
    for (const v of vars) {
      const hex = tokens[v.token];
      expect(hex, `${v.token} is not a token`).toBeDefined();
      const want = toHsl(hex);
      expect(Math.abs(v.h - want.h), `${v.name} hue`).toBeLessThan(0.6);
      expect(Math.abs(v.s - want.s), `${v.name} saturation`).toBeLessThan(0.6);
      expect(Math.abs(v.l - want.l), `${v.name} lightness`).toBeLessThan(0.6);
    }
  });
});

describe("DESIGN.md intent", () => {
  it("the main button colour is the PennyPlan orange and the secondary is navy", () => {
    const light = shadcnVars(between("  .pp-app {"));
    expect(light.find((v) => v.name === "primary")?.token).toBe("pp-brand");
    expect(light.find((v) => v.name === "secondary")?.token).toBe("pp-navy");
  });
});

describe("dark palette matches DESIGN.md", () => {
  const md = readFileSync("DESIGN.md", "utf8").split("\r\n").join("\n");
  const rows = [...md.matchAll(/^\| ([a-z-]+) \| (#[0-9A-Fa-f]{6,8}) \| (#[0-9A-Fa-f]{6,8}) \|/gm)].map((m) => ({ token: `pp-${m[1]}`, light: m[2], dark: m[3] }));
  const all = (block: string) => Object.fromEntries([...block.matchAll(/--(pp-[a-z-]+):\s*(#[0-9A-Fa-f]{6,8})\b/g)].map((m) => [m[1], m[2]]));
  const lightAll = all(between("  :root {\n    --pp-canvas"));
  const darkAll = { ...lightAll, ...all(between("  .dark {\n    --pp-canvas")) }; // dark inherits what it does not override

  it("lists the dark table", () => {
    expect(rows.length).toBeGreaterThan(30);
  });

  it.each(rows.map((r) => [r.token, r] as const))("%s holds the DESIGN.md light and dark values", (_t, r) => {
    expect(lightAll[r.token]?.toUpperCase(), `${r.token} light`).toBe(r.light.toUpperCase());
    expect(darkAll[r.token]?.toUpperCase(), `${r.token} dark`).toBe(r.dark.toUpperCase());
  });
});

/** Owner decisions of 29 Dec 2026 (DESIGN.md, Colors, Dark-mode rules): dark contrast fixes the Android app copies by name. */
describe("dark contrast tokens (owner decisions, 29 Dec 2026)", () => {
  const md = readFileSync("DESIGN.md", "utf8").split("\r\n").join("\n");
  const tw = readFileSync("tailwind.config.ts", "utf8");
  const all = (block: string) => Object.fromEntries([...block.matchAll(/--(pp-[a-z-]+):\s*(#[0-9A-Fa-f]{6,8})\b/g)].map((m) => [m[1], m[2].toUpperCase()]));
  const lightAll = all(between("  :root {\n    --pp-canvas"));
  const darkAll = all(between("  .dark {\n    --pp-canvas"));
  const want = [
    ["input-border", "#CBD5E1", "#64748B"],
    ["selected-border", "#00000000", "#94A3B8"],
    ["chart-bar", "#0F172A4D", "#F1F5F959"],
  ] as const;

  const luminance = (hex: string) => {
    const n = parseInt(hex.slice(1, 7), 16);
    const lin = (c: number) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  };
  const contrast = (a: string, b: string) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  /** An #RRGGBBAA colour laid over an opaque background, as #RRGGBB. */
  const over = (fg: string, bg: string) => {
    const f = parseInt(fg.slice(1, 7), 16);
    const b = parseInt(bg.slice(1, 7), 16);
    const a = fg.length === 9 ? parseInt(fg.slice(7), 16) / 255 : 1;
    const ch = (s: number) => Math.round(((f >> s) & 255) * a + ((b >> s) & 255) * (1 - a));
    return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, "0")).join("")}`;
  };

  it.each(want)("%s is in globals.css, the DESIGN.md frontmatter and Tailwind", (name, light, dark) => {
    expect(lightAll[`pp-${name}`]).toBe(light);
    expect(darkAll[`pp-${name}`]).toBe(dark);
    expect(md).toContain(`\n  ${name}: "${light}"\n`);
    expect(md).toContain(`\n  dark-${name}: "${dark}"\n`);
    expect(tw).toContain(`'${name}': 'var(--pp-${name})'`);
  });

  it("each dark value clears 3:1 on the dark surface (WCAG 1.4.11)", () => {
    const surface = darkAll["pp-surface"];
    expect(contrast(darkAll["pp-input-border"], surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(darkAll["pp-selected-border"], surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(darkAll["pp-selected-border"], darkAll["pp-navy"])).toBeGreaterThanOrEqual(3);
    expect(contrast(over(darkAll["pp-chart-bar"], surface), surface)).toBeGreaterThanOrEqual(3);
  });

  it("selected options in dark are navy with on-navy text (owner decision, 29 Dec 2026)", () => {
    expect(md).toContain("**Owner decision, 29 Dec 2026: the fill is always navy.**");
    expect(contrast(darkAll["pp-on-navy"], darkAll["pp-navy"])).toBeGreaterThanOrEqual(4.5);
  });

  it("light inputs keep today's border", () => {
    expect(lightAll["pp-input-border"]).toBe(lightAll["pp-outline-strong"]);
  });
});
