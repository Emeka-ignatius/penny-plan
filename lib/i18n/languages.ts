/**
 * Every language PennyPlan knows about, in one place (docs/v2/SPEC_LANGUAGES.md, section 3). Adding a language is one entry
 * here and one file in `locales/`. `code` is what the API stores for a person (its `Language` values).
 *
 * `status` decides where a language shows up:
 *  - live:      in the language picker; only reviewed and approved lines are shown, the rest is English
 *  - beta:      in the picker, with a note that it is still being improved
 *  - community: not in the picker; people can help start it (Settings, Language)
 *  - hidden:    nowhere
 */
export type LanguageCode = "EN" | "PCM" | "YO" | "IG" | "HA";
export type LanguageStatus = "live" | "beta" | "community" | "hidden";

export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  status: LanguageStatus;
}

export const LANGUAGES: readonly Language[] = [
  { code: "EN", name: "English", nativeName: "English", dir: "ltr", status: "live" },
  { code: "PCM", name: "Pidgin", nativeName: "Pidgin", dir: "ltr", status: "beta" },
  { code: "IG", name: "Igbo", nativeName: "Igbo", dir: "ltr", status: "community" },
  { code: "YO", name: "Yoruba", nativeName: "Yorùbá", dir: "ltr", status: "community" },
  { code: "HA", name: "Hausa", nativeName: "Hausa", dir: "ltr", status: "community" },
];

export const isLanguageCode = (value: unknown): value is LanguageCode => LANGUAGES.some((l) => l.code === value);

/** The languages a person can pick from in Settings. */
export const pickableLanguages = (): Language[] => LANGUAGES.filter((l) => l.status === "live" || l.status === "beta");

/** Languages people can help start, because they are too empty to offer yet. */
export const communityLanguages = (): Language[] => LANGUAGES.filter((l) => l.status === "community");

/** The file a language's lines live in: `locales/<code lowercased>.json`. */
export const localeFile = (code: LanguageCode): string => `${code.toLowerCase()}.json`;
