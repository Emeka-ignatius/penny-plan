import type { Lang } from "./messages";

/**
 * Everything the home screen says that is NOT a problem message. One place, so the wording stays kind and consistent
 * and copy.test.ts can check it. Pidgin lines are a first pass and need a native speaker's review before launch.
 */
export interface HomeCopy {
  hello: (name: string | null) => string;
  quickLabel: string;
  quickPlaceholder: string;
  quickButton: string;
  quickBusy: string;
  checkTitle: string;
  amountLabel: string;
  spent: string;
  received: string;
  dateToday: string;
  noteLabel: string;
  noCategory: string;
  save: string;
  saving: string;
  cancel: string;
  noAmount: string;
  amountUnreadable: string;
  amountZero: string;
  amountTooBig: string;
  offlineDraft: string;
  saved: string;
  savedOnPhone: string;
  undo: string;
  undone: string;
  recentTitle: string;
  emptyList: string;
  waitingToSend: (n: number) => string;
  allSaved: string;
  needLook: (n: number) => string;
  safeTitle: string;
  leftToday: string;
  spentToday: string;
  signInAgain: string;
  tryAgain: string;
  otherPersonTitle: string;
  otherPersonBody: (unsent: number) => string;
  otherPersonSignOut: string;
  otherPersonClear: string;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const EN: HomeCopy = {
  hello: (name) => (name ? `Hello, ${name.split(" ")[0]}` : "Hello"),
  quickLabel: "What did you spend or receive?",
  quickPlaceholder: 'Type it like you say it, e.g. "bus 300"',
  quickButton: "Check it",
  quickBusy: "Reading…",
  checkTitle: "Is this right?",
  amountLabel: "Amount (₦)",
  spent: "Spent",
  received: "Received",
  dateToday: "Today",
  noteLabel: "Note (optional)",
  noCategory: "No category yet",
  save: "Save",
  saving: "Saving…",
  cancel: "Start again",
  noAmount: 'We couldn\'t find an amount. Try something like "bus 300".',
  amountUnreadable: 'We couldn\'t read that amount. Try "1500" or "1.5k".',
  amountZero: "The amount needs to be more than ₦0.",
  amountTooBig: "That amount is too large for us to keep. Please check it.",
  offlineDraft: "No connection, so we couldn't read it for you. Check the amount and save. It will send when you're back online.",
  saved: "Saved",
  savedOnPhone: "Saved on your phone",
  undo: "Undo",
  undone: "Removed",
  recentTitle: "Recent",
  emptyList: "Nothing logged yet. Your first entry will show here.",
  waitingToSend: (n) => `${n} ${plural(n, "entry is", "entries are")} saved on your phone, waiting to send`,
  allSaved: "Everything is saved",
  needLook: (n) => `${n} ${plural(n, "entry needs", "entries need")} a look`,
  safeTitle: "Safe to spend today",
  leftToday: "Left today",
  spentToday: "Spent today",
  signInAgain: "Sign in",
  tryAgain: "Try again",
  otherPersonTitle: "Someone else used this phone",
  otherPersonBody: (n) =>
    n > 0
      ? `This phone still holds ${n} ${plural(n, "entry", "entries")} from another account that ${plural(n, "hasn't", "haven't")} been sent. Sign out to keep ${plural(n, "it", "them")} safe, or clear them to start fresh.`
      : "This phone holds entries from another account. Sign out, or clear them to start fresh.",
  otherPersonSignOut: "Sign out",
  otherPersonClear: "Clear and start fresh",
};

const PCM: HomeCopy = {
  ...EN,
  hello: (name) => (name ? `How far, ${name.split(" ")[0]}` : "How far"),
  quickLabel: "Wetin you spend or collect?",
  quickPlaceholder: 'Type am as you dey talk am, like "bus 300"',
  quickButton: "Check am",
  quickBusy: "I dey read…",
  checkTitle: "E correct?",
  spent: "I spend",
  received: "I collect",
  save: "Save am",
  saving: "I dey save…",
  saved: "E don save",
  savedOnPhone: "E don save for your phone",
  allSaved: "Everything don save",
  recentTitle: "Wetin you do recently",
  emptyList: "You never log anything. Your first one go show here.",
  safeTitle: "Wetin you fit spend today",
  leftToday: "Wetin remain today",
  spentToday: "Wetin you don spend today",
};

export const homeCopy = (lang: Lang): HomeCopy => (lang === "PCM" ? PCM : EN);
