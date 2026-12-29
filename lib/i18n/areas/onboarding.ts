import { onboardingCopy } from "../../messages/onboarding-copy";
import type { Area } from "../copy";

/**
 * `languages` holds each language's name in its own words and a sample phrase in that language: they are deliberately not
 * translated into the person's language (they are how a Yoruba speaker recognises "Yorùbá").
 */
export const onboardingArea: Area<typeof onboardingCopy> = {
  name: "onboarding",
  source: onboardingCopy,
  // the example phrases are what to type (the entry reader knows them as they are), so they are not translated
  skip: ["languages", "firstPlaceholder", "examples", "salePlaceholder", "costPlaceholder"],
  manual: {
    incomeTitle: {
      keys: { incomeTitle: "How does money come in, {name}?", incomeTitleNoName: "How does money come in?" },
      fn: (t, name: string | null) => (name ? t("incomeTitle", { name }) : t("incomeTitleNoName")),
    },
    picked: {
      keys: { pickedNone: "Nothing picked yet. You can add these later.", pickedSome: "{count} picked · {names}" },
      fn: (t, names: string[]) => (names.length === 0 ? t("pickedNone") : t("pickedSome", { count: names.length, names: `${names.slice(0, 4).join(", ")}${names.length > 4 ? "…" : ""}` })),
    },
    bizAlready: {
      keys: { bizAlready: "{name} is set up.", bizAlreadyNoName: "Your business is set up." },
      fn: (t, name: string | null) => (name ? t("bizAlready", { name }) : t("bizAlreadyNoName")),
    },
    setupTitle: {
      keys: { setupTitle: "Getting {business} ready, {name}", setupTitleNoName: "Getting {business} ready", setupTitleNoBusiness: "Getting your business ready" },
      fn: (t, business: string | null, name?: string | null) => (business && name ? t("setupTitle", { business, name }) : business ? t("setupTitleNoName", { business }) : t("setupTitleNoBusiness")),
    },
    setupPlaces: {
      keys: { setupPlaces: "Adding {names}", setupPlacesNone: "Adding your sales places" },
      fn: (t, names: string | null) => (names ? t("setupPlaces", { names }) : t("setupPlacesNone")),
    },
    welcome: {
      keys: { welcome: "You're in, {name}", welcomeNoName: "You're in" },
      fn: (t, name: string | null) => (name ? t("welcome", { name }) : t("welcomeNoName")),
    },
  },
};
