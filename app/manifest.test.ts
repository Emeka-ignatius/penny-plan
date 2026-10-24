import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

const m = manifest();
const css = readFileSync("app/globals.css", "utf8").split("\r\n").join("\n");
const stage = /--pp-stage:\s*(#[0-9A-Fa-f]{6})/.exec(css)?.[1];

describe("the app manifest (what makes PennyPlan installable)", () => {
  it("opens at the diary, as a standalone app, within its own scope", () => {
    expect(m.start_url).toBe("/app");
    expect(m.display).toBe("standalone");
    expect(m.scope).toBe("/");
    expect(m.id).toBe("/app");
  });

  it("has a short name that fits under an icon, and a longer one for the install screen", () => {
    expect(m.short_name!.length).toBeLessThanOrEqual(12);
    expect(m.name!.length).toBeGreaterThan(m.short_name!.length);
  });

  it("has the icons Chrome needs (192 and 512), plus maskable ones, and every file exists", () => {
    const icons = m.icons ?? [];
    for (const size of ["192x192", "512x512"]) {
      expect(icons.some((i) => i.sizes === size && i.purpose === "any")).toBe(true);
      expect(icons.some((i) => i.sizes === size && i.purpose === "maskable")).toBe(true);
    }
    for (const icon of icons) expect(existsSync(join("public", icon.src)), icon.src).toBe(true);
  });

  it("uses the same dark colour as the first-run screens, so the phone's bars match", () => {
    expect(stage).toBeDefined();
    expect(m.theme_color?.toLowerCase()).toBe(stage!.toLowerCase());
    expect(m.background_color?.toLowerCase()).toBe(stage!.toLowerCase());
  });

  it("offers shortcuts that point at real places in the app, with icons that exist", () => {
    const shortcuts = m.shortcuts ?? [];
    expect(shortcuts.length).toBeGreaterThanOrEqual(1);
    expect(shortcuts.length).toBeLessThanOrEqual(4); // Android shows at most four
    for (const s of shortcuts) {
      expect(s.url.startsWith("/app")).toBe(true);
      for (const icon of s.icons ?? []) expect(existsSync(join("public", icon.src)), icon.src).toBe(true);
    }
    expect(shortcuts.map((s) => s.url)).toContain("/app?sheet=add");
  });
});
