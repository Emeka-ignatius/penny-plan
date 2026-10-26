"use client";

import { useEffect, useMemo, useState } from "react";
import { CRITICAL, EN_LINES, loadLocale } from "@/lib/i18n";
import { localize, type Area, type AnyT, type ExtractedLine } from "@/lib/i18n/copy";
import type { LanguageCode } from "@/lib/i18n/languages";
import { createText, type Locale } from "@/lib/i18n/text";
import { useAppMaybe } from "../_components/app-context";

const loaded = new Map<LanguageCode, Locale>();

/**
 * The person's language file, once fetched (null before that, and for English). Fetched in the background the first time,
 * so nothing waits and nothing ever shows a blank or a key. Works before sign-in too (English, until the phone knows better).
 */
function useLocale(): Locale | null {
  const language: LanguageCode = useAppMaybe()?.language ?? "EN";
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
export function useCopy<T extends object>(area: Area<T>): T {
  const locale = useLocale();
  return useMemo(() => localize(area, createText(EN_LINES, locale, CRITICAL) as unknown as AnyT, EN_LINES as unknown as Record<string, ExtractedLine>), [area, locale]);
}
