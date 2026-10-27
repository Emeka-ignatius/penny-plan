import critical from "./critical.json";
import en from "./locales/en.json";
import type { ExtractedLine } from "./copy";
import type { LanguageCode } from "./languages";
import { createText, type CriticalRules, type Locale } from "./text";

/** English is the source: it defines every key. It ships with the app; the other languages are loaded only for the people who use them. */
export const EN_LINES = en;
export type TextKey = keyof typeof en;
export const CRITICAL: CriticalRules = critical;

/** One language's file. Dynamic, so a person only downloads their own. */
export async function loadLocale(code: LanguageCode): Promise<Locale> {
  switch (code) {
    case "PCM":
      return (await import("./locales/pcm.json")).default as Locale;
    case "IG":
      return (await import("./locales/ig.json")).default as Locale;
    case "YO":
      return (await import("./locales/yo.json")).default as Locale;
    case "HA":
      return (await import("./locales/ha.json")).default as Locale;
    default:
      return {};
  }
}

/**
 * The English lines taken from the copy files (everything but the few written by hand). English readers never need them
 * (the screens read the copy objects directly); they are fetched only for someone reading another language.
 */
export async function loadAreaLines(): Promise<Record<string, ExtractedLine>> {
  return (await import("./locales/en.areas.json")).default as unknown as Record<string, ExtractedLine>;
}

/** `t` for a language whose file is already in hand (used by the hook, and anywhere with no hook, like tests). */
export const textFor = (locale: Locale | null) => createText(en, locale, CRITICAL);
