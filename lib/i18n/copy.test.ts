import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AREAS } from "./areas";
import { extract, localize, paramNames, type AnyT, type ExtractedLine } from "./copy";
import glossary from "./glossary.json";
import { checkLine } from "./checks";
import { CRITICAL } from "./index";
import { createText, type Locale } from "./text";

const enFile: Record<string, ExtractedLine> = JSON.parse(readFileSync(path.join(__dirname, "locales", "en.areas.json"), "utf8"));

const PROBES: unknown[][] = [["X"], [null], [0], [1], [2], [5], [[]], [["a", "b"]], [["a", "b", "c", "d", "e", "f"]], ["X", "Y"], [1, 3], [2, 3], ["X", 2], [0, 3]];
const outcome = (fn: (...a: unknown[]) => unknown, args: unknown[]) => {
  try {
    return fn(...args);
  } catch {
    return "(throws)";
  }
};

/** The same shape, the same words, and functions that answer the same for plain values. */
function sameAs(original: unknown, made: unknown, where: string) {
  if (typeof original === "function") {
    expect(typeof made, where).toBe("function");
    for (const probe of PROBES) expect(outcome(made as never, probe), `${where}(${JSON.stringify(probe)})`).toEqual(outcome(original as never, probe));
  } else if (Array.isArray(original)) {
    expect(Array.isArray(made), where).toBe(true);
    expect((made as unknown[]).length, where).toBe(original.length);
    original.forEach((item, i) => sameAs(item, (made as unknown[])[i], `${where}.${i}`));
  } else if (original && typeof original === "object") {
    expect(Object.keys(made as object).sort(), where).toEqual(Object.keys(original).sort());
    for (const [k, v] of Object.entries(original)) sameAs(v, (made as Record<string, unknown>)[k], `${where}.${k}`);
  } else {
    expect(made, where).toEqual(original);
  }
}

describe.each(AREAS.map((a) => [a.name, a] as const))("the %s area", (_name, area) => {
  const lines = extract(area);

  it("has its English lines in en.areas.json, exactly (run `pnpm i18n:extract` after editing a copy file)", () => {
    for (const [key, line] of Object.entries(lines)) expect(enFile[key], `${key} is missing or out of date`).toEqual(line);
  });

  it("has no English lines in en.areas.json that the area no longer has", () => {
    const own = Object.keys(enFile).filter((k) => k.startsWith(`${area.name}.`));
    expect(own.sort()).toEqual(Object.keys(lines).sort());
  });

  it("gives the screens back exactly what they read before, when the language is English", () => {
    const en: Locale = enFile as unknown as Locale;
    const t = createText(en, null, CRITICAL) as unknown as AnyT;
    sameAs(area.source, localize(area, t, enFile), area.name);
  });

  it("writes every blank in a template with a name the function really has", () => {
    for (const [key, line] of Object.entries(lines)) {
      if (!line.args) continue;
      for (const name of line.args) expect(line.v, key).toContain(`{${name}}`);
    }
  });

  it("passes the same checks a translation must pass, in English, so a translator is held to nothing impossible", () => {
    for (const [key, line] of Object.entries(lines)) expect(checkLine(line.v, line.v, { glossary }), key).toEqual([]);
  });
});

describe("paramNames", () => {
  it("reads parameter names from the function as written", () => {
    expect(paramNames((n: number, total: number) => `${n}${total}`)).toEqual(["n", "total"]);
    expect(paramNames((name: string | null) => String(name))).toEqual(["name"]);
    expect(paramNames(() => "x")).toEqual([]);
  });
});
