import type { Params } from "./format";
import type { Line } from "./text";

/**
 * Moving an area's copy file (a plain object of words and small functions) onto the language system WITHOUT changing the
 * screens that read it. The English object stays the source; `extract` turns it into lines for `locales/en.json`, and
 * `localize` gives back an object of the same shape whose words come from the person's language (or English).
 *
 *   strings and arrays of strings    ->  one line each, keyed by their path:  "onboarding.income.DAILY.label"
 *   a function that only fills in blanks, like (n, total) => `${n} of ${total}`   ->  one template line: "{n} of {total}"
 *   a function that chooses between wordings (a plural, a missing name)  ->  written by hand as a `manual` entry
 */
export type Scoped = (suffix: string, params?: Params) => string;

export interface Manual {
  /** the lines this function needs, by suffix, in English */
  keys: Record<string, string>;
  /** the same behaviour as the old function, choosing between those lines */
  fn: (t: Scoped, ...args: never[]) => string;
}

export interface AreaOptions {
  /** paths left exactly as they are: sample phrases in several languages, example amounts, names a screen looks things up by. `*` is any one step. */
  skip?: readonly string[];
  /** hand-written functions, by their path */
  manual?: Record<string, Manual>;
}

export interface Area<T extends object = object> extends AreaOptions {
  name: string;
  source: T;
}

export type AnyT = (key: string, params?: Params) => string;
export type ExtractedLine = Line & { args?: string[] };

/** A skipped path matches itself and everything under it; a `*` stands for any one step ("tours.*.*.target"). */
const isSkipped = (path: string, skip: readonly string[] = []) =>
  skip.some((pattern) => {
    const steps = pattern.split(".");
    const own = path.split(".");
    return own.length >= steps.length && steps.every((step, i) => step === "*" || step === own[i]);
  });
const join = (prefix: string, key: string | number) => (prefix ? `${prefix}.${key}` : String(key));

/** The parameter names of a function, in order: "(n, total) => ..." gives ["n", "total"]. Needs the source as written, so only the scripts and tests use it. */
export function paramNames(fn: (...args: never[]) => unknown): string[] {
  const text = fn.toString();
  const match = /^\s*(?:async\s*)?(?:function\s*[\w$]*\s*)?\(([^)]*)\)/.exec(text) ?? /^\s*([\w$]+)\s*=>/.exec(text);
  if (!match) return [];
  return match[1]
    .split(",")
    .map((p) => p.replace(/=.*$/, "").replace(/:.*$/, "").trim())
    .filter(Boolean);
}

/**
 * Does this function only fill in blanks? Tried the honest way: its answer for plain values (a word, 0, 1, 2, nothing at all)
 * must be exactly its template with each blank replaced. A function that picks between wordings, or reads a list's length,
 * answers differently for some of them (or throws), and needs a hand-written entry.
 */
function fillsBlanksOnly(fn: (...args: never[]) => unknown): boolean {
  const names = paramNames(fn);
  const call = fn as (...args: unknown[]) => unknown;
  const template = call(...names.map((n) => `{${n}}`));
  if (typeof template !== "string") return false;
  // An argument that never shows up in the words was used to CHOOSE them (period === "WEEK" ? ... : ...): that is a hand-written entry.
  if (!names.every((n) => template.includes(`{${n}}`))) return false;
  for (const probe of ["X", 0, 1, 2, null]) {
    try {
      if (call(...names.map(() => probe)) !== template.replace(/\{[\w$]+\}/g, String(probe))) return false;
    } catch {
      return false;
    }
  }
  return true;
}

/** Every line an area contributes, keyed `${area}.${path}`. Throws for a function that needs a hand-written entry. */
export function extract(area: Area): Record<string, ExtractedLine> {
  const out: Record<string, ExtractedLine> = {};
  const needsManual: string[] = [];
  const visit = (value: unknown, path: string) => {
    if (isSkipped(path, area.skip)) return;
    if (typeof value === "string") {
      out[`${area.name}.${path}`] = { v: value };
    } else if (typeof value === "function") {
      const manual = area.manual?.[path];
      if (manual) {
        for (const [suffix, v] of Object.entries(manual.keys)) out[`${area.name}.${suffix}`] = { v };
        return;
      }
      const fn = value as (...args: string[]) => unknown;
      if (!fillsBlanksOnly(fn)) return void needsManual.push(path);
      const names = paramNames(fn);
      const result = fn(...names.map((n) => `{${n}}`));
      if (typeof result !== "string") throw new Error(`${area.name}.${path} did not return a string.`);
      out[`${area.name}.${path}`] = { v: result, args: names };
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => visit(item, join(path, i)));
    } else if (value && typeof value === "object") {
      for (const [key, item] of Object.entries(value)) visit(item, join(path, key));
    }
  };
  visit(area.source, "");
  if (needsManual.length > 0) throw new Error(`${area.name}: these choose between wordings; add them to manual: ${needsManual.join(", ")}`);
  return out;
}

/**
 * The area's copy object with its words taken from `t`. Anything not in the language system (a skipped path, or a line the
 * English file does not have yet) stays as the English object has it, so a missing line can only ever show English.
 */
export function localize<T extends object>(area: Area<T>, t: AnyT, english: Record<string, ExtractedLine>): T {
  const scoped: Scoped = (suffix, params) => t(`${area.name}.${suffix}`, params);
  const visit = (value: unknown, path: string): unknown => {
    if (isSkipped(path, area.skip)) return value;
    const key = `${area.name}.${path}`;
    if (typeof value === "string") return english[key] ? t(key) : value;
    if (typeof value === "function") {
      const manual = area.manual?.[path];
      if (manual) return (...args: never[]) => manual.fn(scoped, ...args);
      const args = english[key]?.args;
      if (!args) return value;
      return (...given: unknown[]) => t(key, Object.fromEntries(args.map((name, i) => [name, given[i] as string | number])));
    }
    if (Array.isArray(value)) return value.map((item, i) => visit(item, join(path, i)));
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, item]) => [k, visit(item, join(path, k))]));
    return value;
  };
  return visit(area.source, "") as T;
}
