import type { components } from "@/lib/api/schema";
import { surveyCopy, surveyQuestions, type Question } from "@/lib/messages/survey-copy";
import { promptMemory } from "@/lib/prompt-memory";

/** The answers as the API keeps them. A question that was skipped has no key. */
export type Answers = components["schemas"]["SurveyAnswers"];

export const TOTAL = surveyQuestions.length;

/** More than this many ticked and Penny says they use plenty. */
export const MANY = 3;

/** Has the person given this question an answer? (A follow-up on its own does not count.) */
export function isAnswered(q: Question, a: Answers): boolean {
  switch (q.id) {
    case "ease":
      return typeof a.ease === "number";
    case "features":
      return (a.features?.length ?? 0) > 0;
    case "wish":
      return (a.wish ?? "").trim().length > 0;
    default:
      return typeof a[q.id] === "string";
  }
}

export const answeredCount = (a: Answers): number => surveyQuestions.filter((q) => isAnswered(q, a)).length;

/** Where to pick up: the first question not answered yet, or the first one when everything is. */
export function resumeAt(a: Answers): number {
  const i = surveyQuestions.findIndex((q) => !isAnswered(q, a));
  return i === -1 ? 0 : i;
}

/** A tap on one of these moves on by itself. The WhatsApp question waits when there is a "what happened?" to answer. */
export function movesOnByItself(q: Question, a: Answers): boolean {
  if (q.kind !== "single") return false;
  return !(q.id === "whatsapp" && a.whatsapp === "misunderstands");
}

/** What Penny says under the question for the answer given, or nothing. */
export function reaction(q: Question, a: Answers): string | null {
  if (q.kind === "single") {
    const id = a[q.id];
    return [...q.choices, ...(q.none ? [q.none] : [])].find((c) => c.id === id)?.react ?? null;
  }
  if (q.kind === "scale") return q.faces.find((f) => f.value === a.ease)?.react ?? null;
  if (q.kind === "multi") {
    const n = a.features?.length ?? 0;
    return n === 0 ? q.react.none : n > MANY ? q.react.many : q.react.some;
  }
  return null;
}

export type Feature = NonNullable<Answers["features"]>[number];
export type Issue = NonNullable<Answers["whatsappIssues"]>[number];

/** Adds the id to the list, or takes it out if it is already there. */
export const toggle = <T extends string>(list: readonly T[] | undefined, id: T): T[] => (list?.includes(id) ? list.filter((x) => x !== id) : [...(list ?? []), id]);

/** Adds a spark to what was typed, on a new line if there is already something there. */
export const withSpark = (typed: string | undefined, spark: string): string => {
  const now = (typed ?? "").trim();
  if (now.toLowerCase().includes(spark.toLowerCase())) return now;
  return now ? `${now}\n${spark}` : spark;
};

/** The answers to send: the follow-up on WhatsApp is only sent while it still applies. */
export function toSend(a: Answers): Answers {
  if (a.whatsapp && a.whatsapp !== "misunderstands") {
    const { whatsappIssues: _issues, whatsappNote: _note, ...rest } = a;
    return rest;
  }
  return a;
}

// ------------------------------------------------------------------------------------------------ remembered on this phone

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type Mode = "member" | "guest";
/** Signed in and signed out keep separate drafts, so a visitor's answers never mix into an account by accident. */
const draftKey = (mode: Mode): string => (mode === "guest" ? "pp-survey-draft-guest" : "pp-survey-draft");

/** Answers not yet known to have reached us, kept so a lost signal or a closed tab loses nothing. Wrapped: private windows throw. */
export function loadDraft(store: Store, mode: Mode = "member"): Answers {
  try {
    const raw = store.getItem(draftKey(mode));
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Answers) : {};
  } catch {
    return {};
  }
}
export function saveDraft(store: Store, a: Answers, mode: Mode = "member"): void {
  try {
    store.setItem(draftKey(mode), JSON.stringify(a));
  } catch {
    // not kept; the answers are still on screen and are sent as the person goes
  }
}
export function clearDraft(store: Store, mode: Mode = "member"): void {
  try {
    store.removeItem(draftKey(mode));
  } catch {
    // nothing to do
  }
}

// ------------------------------------------------------------------------------------------------ the card on Home

/** "Not now" hides the card for a week; finishing the survey hides it for good. */
const cardMemory = promptMemory("pp-survey-card", 7 * 24 * 60 * 60 * 1000);
export const surveyCardHidden = cardMemory.hidden;
export const snoozeSurveyCard = cardMemory.snooze;
export const finishSurveyCard = cardMemory.finish;

/**
 * Only people who have used PennyPlan a little are asked what they think of it, and never once they have answered. Entries on this
 * phone are the measure (it works offline and needs no extra call): at least five.
 */
export const MIN_ENTRIES_FOR_CARD = 5;
export const showSurveyCard = (f: { status: "none" | "started" | "done" | undefined; entries: number; hidden: boolean }): boolean =>
  f.status !== undefined && f.status !== "done" && f.entries >= MIN_ENTRIES_FOR_CARD && !f.hidden;

/** The link that opens a WhatsApp chat with the founder, or null when no number has been set for this copy of the app. */
export function founderLink(number: string | undefined): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}?text=${encodeURIComponent(surveyCopy.founderMessage)}` : null;
}

// ------------------------------------------------------------------------------------------------ someone with no account

/** What this browser remembers about a visitor who answered without an account: the id the API gave, what they left, and whether they finished. */
export interface GuestMemory {
  guestId?: string;
  name?: string;
  email?: string;
  done?: boolean;
}
const GUEST_KEY = "pp-survey-guest";

export function loadGuest(store: Store): GuestMemory {
  try {
    const raw = store.getItem(GUEST_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as GuestMemory) : {};
  } catch {
    return {};
  }
}
export function saveGuest(store: Store, g: GuestMemory): void {
  try {
    store.setItem(GUEST_KEY, JSON.stringify(g));
  } catch {
    // not kept; the next save starts a new row, which is harmless
  }
}

/** What a visitor typed on the last step. `website` is the hidden box: it stays empty for a person. */
export interface Contact {
  name?: string;
  email?: string;
  website?: string;
}

/** A loose look, only to catch a typo before sending: the API checks it properly. */
export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** The link that takes a visitor into sign-up and straight to adding a first spend. The email, if they left one, is already filled in. */
export const firstExpenseHref = (email?: string): string => `/sign-in?next=${encodeURIComponent("/app?sheet=add")}${email && isEmail(email) ? `&email=${encodeURIComponent(email.trim())}` : ""}`;

/** `?ref=tiktok` from the link, if it is a plain short word. Anything else is dropped. */
export const cleanSource = (value: string | undefined): string | undefined => (value && /^[a-z0-9_-]{1,30}$/i.test(value) ? value : undefined);

/** What the flow talks to. A signed-in person's goes to their account; a visitor's goes to the public survey. */
export interface SurveyBackend {
  /** Where they got to. Null when it cannot be known (no signal): they simply start. */
  load(): Promise<{ done: boolean; answers: Answers } | null>;
  save(input: { answers: Answers; done: boolean; contact?: Contact }): Promise<void>;
}
