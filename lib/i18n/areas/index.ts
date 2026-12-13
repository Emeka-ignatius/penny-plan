import type { Area } from "../copy";
import { businessArea } from "./business";
import { debtsArea } from "./debts";
import { homeArea } from "./home";
import { settingsArea } from "./settings";
import { firstRunArea } from "./first-run";
import { onboardingArea } from "./onboarding";
import { passkeyArea } from "./passkey";
import { signInArea } from "./sign-in";
import { statementArea } from "./statement";
import { tourArea } from "./tour";

/**
 * Every area of copy that has moved onto the language system. Only the scripts and tests import this (it pulls in every
 * area); a screen imports just its own area file. An area's lines in `locales/en.json` are written by `pnpm i18n:extract`.
 */
export const AREAS: readonly Area[] = [signInArea, onboardingArea, firstRunArea, passkeyArea, tourArea, homeArea, settingsArea, debtsArea, statementArea, businessArea] as readonly Area[];
