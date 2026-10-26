"use client";

import { useEffect, useMemo, useState } from "react";
import { CRITICAL, EN_LINES, loadLocale } from "@/lib/i18n";
import type { LanguageCode } from "@/lib/i18n/languages";
import { createText, type Locale } from "@/lib/i18n/text";
import { useApp } from "../_components/app-provider";

const loaded = new Map<LanguageCode, Locale>();

/**
 * `t("primer.notify.title")`: the line in the person's language when it is fit to show, else English (see
 * lib/i18n/text.ts). English is always there at once; the person's own language file is fetched in the background the first
 * time, so nothing waits and nothing ever shows a blank or a key.
 */
export function useT() {
  const { language } = useApp();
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

  const locale = state && state.code === language ? state.locale : null;
  return useMemo(() => createText(EN_LINES, locale, CRITICAL), [locale]);
}
