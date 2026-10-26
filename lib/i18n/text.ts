import { interpolate, type Params } from "./format";

/**
 * How a line is chosen (docs/v2/SPEC_LANGUAGES.md, sections 4 and 5):
 *
 *   the language has the line, it is reviewed (or approved by people), and the English has not changed since  ->  that wording
 *   anything else                                                                                               ->  English
 *
 * A `draft` is never shown. A line that is *critical* (it has an amount, or it is about deleting, privacy or errors) is only
 * shown once the owner has reviewed it; votes alone do not make it live.
 */
export type LineState = "reviewed" | "community" | "draft";

export interface Line {
  v: string;
  s?: LineState;
  /** a fingerprint of the English wording this line was written against; if the English changes, this line waits for a new look */
  src?: string;
}
export type Locale = Record<string, Line>;

/** FNV-1a, 32 bit, as 8 hex characters. Small and the same everywhere (browser, server, scripts). */
export function hashOf(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export interface CriticalRules {
  /** a key that starts with one of these is critical */
  prefixes: readonly string[];
}

/** A line is critical when its key says so, or when the English has a digit or a naira sign (an amount, a limit, a count). */
export function isCritical(key: string, english: string, rules: CriticalRules): boolean {
  return rules.prefixes.some((p) => key.startsWith(p)) || /[0-9₦]/.test(english);
}

export type Why = "no_line" | "draft" | "needs_review" | "stale";

/** Is this line fit to show in its language? `null` means yes; otherwise the reason it falls back to English. */
export function whyNotShown(key: string, en: Locale, line: Line | undefined, rules: CriticalRules): Why | null {
  if (!line || !line.v.trim()) return "no_line";
  if (line.s !== "reviewed" && line.s !== "community") return "draft"; // a draft, or a line with no state, is never shown
  const source = en[key]?.v ?? "";
  if (line.src && line.src !== hashOf(source)) return "stale";
  if (line.s === "community" && isCritical(key, source, rules)) return "needs_review";
  return null;
}

/**
 * The `t` function for one person: `t("home.hello", { name })`. `locale` is their language's file (null while it loads, or
 * for English); until then, and for any line not fit to show, the English is used. It never throws and never returns a key.
 */
export function createText<L extends Locale>(en: L, locale: Locale | null, rules: CriticalRules) {
  return (key: Extract<keyof L, string>, params?: Params): string => {
    const english = en[key]?.v ?? "";
    const own = locale ? locale[key] : undefined;
    const template = own && whyNotShown(key, en, own, rules) === null ? own.v : english;
    return interpolate(template, params);
  };
}
