"use client";

import { useEffect, useMemo, useState } from "react";
import { CRITICAL, EN_LINES, loadAreaLines, loadLocale } from "@/lib/i18n";
import { localize, type Area, type AnyT, type ExtractedLine } from "@/lib/i18n/copy";
import type { LanguageCode } from "@/lib/i18n/languages";
import { createText, type Locale } from "@/lib/i18n/text";
import { useAppMaybe } from "../_components/app-context";

const loaded = new Map<LanguageCode, Locale>();

/**
 * The person's language file, once fetched (null before that, and for English). Fetched in the background the first time,
 * so nothing waits and nothing ever shows a blank or a key. Works before sign-in too (English, until the phone knows better).
 */
function useLocale(chosen?: LanguageCode): Locale | null {
  const fromApp = useAppMaybe()?.language;
  const language: LanguageCode = chosen ?? fromApp ?? "EN";
  const [state, setState] = useState<{ code: LanguageCode; locale: Locale } | null>(() => {
    const hit = loaded.get(language);
    return hit ? { code: language, locale: hit } : null;
  });

  useEffect(() => {
    if (language === "EN" || loaded.has(language)) {
      const hit = loaded.get(language);
      setState(hit ? { code: language, locale: hit } : null);
      return;
    }
    let live = true;
    loadLocale(language)
      .then((locale) => {
        loaded.set(language, locale);
        if (live) setState({ code: language, locale });
      })
      .catch(() => undefined); // offline and not cached: stay in English
    return () => {
      live = false;
    };
  }, [language]);

  return state && state.code === language ? state.locale : null;
}

/**
 * `t("primer.notify.title")`: the line in the person's language when it is fit to show, else English (see
 * lib/i18n/text.ts).
 */
export function useT() {
  const locale = useLocale();
  return useMemo(() => createText(EN_LINES, locale, CRITICAL), [locale]);
}

/**
 * An area's copy object (see lib/i18n/copy.ts) in the person's language: the same shape the screens already read
 * (`copy.title`, `copy.stepOf(1, 4)`), with each word taken from their language when it is fit to show, else English.
 */
export function useCopy<T extends object>(area: Area<T>, language?: LanguageCode): T {
  // `language` is for the one place that runs before the app state exists (the provider that builds it)
  const locale = useLocale(language);
  const lines = useAreaLines(locale !== null);
  return useMemo(() => {
    // English, or another language's file not here yet: the screens read the copy exactly as written, with nothing to look up.
    if (!locale || !lines) return area.source;
    const english = { ...EN_LINES, ...lines } as unknown as Record<string, ExtractedLine>;
    return localize(area, createText(english as never, locale, CRITICAL) as unknown as AnyT, english);
  }, [area, locale, lines]);
}

let areaLines: Record<string, ExtractedLine> | null = null;
let areaLinesLoading: Promise<void> | null = null;

/** The English area lines, fetched once and only when a non-English language file is in use. */
function useAreaLines(needed: boolean): Record<string, ExtractedLine> | null {
  const [lines, setLines] = useState(areaLines);
  useEffect(() => {
    if (!needed || areaLines) return setLines(areaLines);
    let live = true;
    areaLinesLoading ??= loadAreaLines().then((l) => void (areaLines = l)).catch(() => void (areaLinesLoading = null));
    void areaLinesLoading.then(() => live && setLines(areaLines));
    return () => {
      live = false;
    };
  }, [needed]);
  return lines;
}
