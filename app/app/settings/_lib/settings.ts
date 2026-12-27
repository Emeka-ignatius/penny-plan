import type { AccountType } from "@/lib/queries/accounts";
import type { Channel, QuietHours } from "@/lib/queries/notifications";

/** Where money lives for most people we built this for, with the kind each one is. One tap adds it. */
export const ACCOUNT_PRESETS: readonly { name: string; type: AccountType }[] = [
  { name: "Cash", type: "CASH" },
  { name: "OPay", type: "WALLET" },
  { name: "PalmPay", type: "WALLET" },
  { name: "Moniepoint", type: "BANK" },
  { name: "Kuda", type: "BANK" },
  { name: "GTBank", type: "BANK" },
  { name: "Access", type: "BANK" },
  { name: "Zenith", type: "BANK" },
  { name: "First Bank", type: "BANK" },
  { name: "UBA", type: "BANK" },
  { name: "Ajo", type: "AJO" },
];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Is there already one with this name? Names are compared without caring about capitals or spaces at the ends. */
export const nameTaken = (list: readonly { id: string; name: string }[], name: string, exceptId?: string): boolean => !!name.trim() && list.some((x) => x.id !== exceptId && same(x.name, name));

/** The presets not added yet. */
export const presetsLeft = (accounts: readonly { name: string }[]): typeof ACCOUNT_PRESETS => ACCOUNT_PRESETS.filter((p) => !accounts.some((a) => same(a.name, p.name)));

// ---------------------------------------------------------------------------------------------- notifications

export const hasChannel = (channels: readonly Channel[], channel: Channel): boolean => channels.includes(channel);

/** Turns one channel on or off and leaves every other one exactly as it was (the screen only manages some of them). */
export const withChannel = (channels: readonly Channel[], channel: Channel, on: boolean): Channel[] => {
  const rest = channels.filter((c) => c !== channel);
  return on ? [...rest, channel] : rest;
};

const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Quiet hours are two clock times that differ. The window may run past midnight (22:00 to 06:00). */
export const validQuiet = (q: { start: string; end: string }): boolean => CLOCK.test(q.start) && CLOCK.test(q.end) && q.start !== q.end;

export const DEFAULT_QUIET = { start: "22:00", end: "06:00" } as const;

/** The daily reminder is only ever sent between 8am and 9pm (the server refuses any other time too). */
export const reminderTimeOk = (time: string): boolean => CLOCK.test(time) && time >= "08:00" && time <= "21:00";

/**
 * One quiet-hours setting for every kind of notice, since a person thinks of "don't disturb me at night", not of three
 * separate clocks. Returns the shared window; null when all are off or they disagree (so the screen shows it as off and
 * saving sets them all the same).
 */
export function sharedQuiet(prefs: readonly { quietHours: QuietHours }[]): QuietHours {
  const first = prefs[0]?.quietHours ?? null;
  if (!first) return null;
  return prefs.every((p) => p.quietHours?.start === first.start && p.quietHours?.end === first.end) ? first : null;
}

// ---------------------------------------------------------------------------------------------- time zone

/** The time zones to offer: the person's own, the phone's, then the rest of Africa. No made-up entries. */
export function zoneChoices(current: string, device: string | null, all: readonly string[]): string[] {
  const africa = all.filter((z) => z.startsWith("Africa/"));
  return [...new Set([current, ...(device ? [device] : []), ...africa])];
}

export const deviceZone = (): string | null => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
};

export const allZones = (): string[] => {
  try {
    return (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.("timeZone") ?? ["Africa/Lagos"];
  } catch {
    return ["Africa/Lagos"];
  }
};

/** "Africa/Lagos" -> "Lagos". */
export const zoneName = (zone: string): string => zone.split("/").slice(1).join(" / ").replace(/_/g, " ") || zone;

// ---------------------------------------------------------------------------------------------- privacy

/** The exact words the API needs before it removes an account. */
export const DELETE_PHRASE = "DELETE MY ACCOUNT";
export const phraseMatches = (typed: string): boolean => typed.trim() === DELETE_PHRASE;

type Agreement = { purpose: string; recorded?: boolean; granted?: boolean; at?: string | null };

/**
 * The lines under the privacy choices: one for the terms and one for the privacy notice, each only when that agreement is
 * on record and was given, with its date. Nothing otherwise (no bare "Not answered yet" naming nothing); an empty list
 * means the box is not drawn at all. Same rule as the Android app.
 */
export function agreementLines(consents: readonly Agreement[], words: { agreedTerms: (when: string) => string; agreedPrivacy: (when: string) => string }, when: (iso: string | null) => string): string[] {
  const given = (purpose: "TERMS" | "PRIVACY") => consents.find((c) => c.purpose === purpose && c.recorded && c.granted);
  const terms = given("TERMS");
  const privacy = given("PRIVACY");
  return [...(terms ? [words.agreedTerms(when(terms.at ?? null))] : []), ...(privacy ? [words.agreedPrivacy(when(privacy.at ?? null))] : [])];
}

/** Two letters for the round picture: first letters of the first two words of the name, else of the email. */
export function initials(name: string | null, email: string | null): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length) return words.slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  return (email ?? "?").trim()[0]?.toUpperCase() ?? "?";
}
