import type { TourId } from "@/lib/tour/tour-logic";

/** One stop on a tour: which element to light up (by its data-tour name), and what to say about it. */
export interface TourStep {
  target: string;
  title: string;
  body: string;
}

/**
 * Everything the guided tours say. One place, so the wording stays short, plain and kind, and tour-copy.test.ts can check
 * it. English for now: the Pidgin version needs a native speaker's review before it ships, like the rest.
 */
export const tourCopy = {
  next: "Next",
  done: "Got it",
  skip: "Skip tour",
  stepOf: (n: number, total: number) => `${n} of ${total}`,
  dialogLabel: "A quick tour",

  // Settings: take it again
  replayTitle: "Take the tour again",
  replayHint: "A quick walk through the main screens",
  replayDone: "Starting the tour again.",
  replayFailed: "We couldn't start it again just now. Check your connection and try again.",

  tours: {
    home: [
      { target: "safe-to-spend", title: "Your number for today", body: "This is what's safe to spend today. It goes down as you log what you spend." },
      { target: "penny-bar", title: "Log in a few words", body: "Type or say it, like “bus 300” or “rice 4500”. You check it before it saves." },
      { target: "add", title: "Or use the Add button", body: "Open the full form here, record your voice, or paste a bank alert." },
      { target: "whatsapp", title: "Log it on WhatsApp", body: "Send “bus 300”, a receipt photo or a voice note to PennyPlan on WhatsApp, and it is logged for you." },
      { target: "ask-penny", title: "Ask Penny anytime", body: "Tap here on any screen to ask things like “How much did I spend this week?”. Answers come from your own entries." },
      { target: "nav", title: "Find your way around", body: "Activity shows everything you logged. Insights explains it. Budgets keeps your limits." },
    ],
    activity: [
      { target: "activity-filters", title: "Find anything", body: "Search, or narrow it down by period, type or category." },
      { target: "activity-export", title: "Keep a copy", body: "Get a statement by email, or a spreadsheet of everything." },
    ],
    business: [
      { target: "biz-head", title: "Your business, on its own", body: "Everything here is the business only. Your own spending stays on the Personal side." },
      { target: "biz-profit", title: "Your profit", body: "Sales less costs. It changes as soon as you log." },
      { target: "biz-bar", title: "Log a sale the way you'd say it.", body: "Try “sold 5 packs 12500”. You check it before it saves." },
      { target: "add", title: "Log a sale or a cost", body: "Tap Add for a sale, a cost, money you put in or money you took out." },
      { target: "nav", title: "Find your way around", body: "Activity lists your business entries. Report shows the month. Personal is your own money." },
    ],
    budgets: [
      { target: "budgets-main", title: "Set a limit that fits you", body: "Pick a weekly or monthly limit. Your safe-to-spend number on Home is worked out from it." },
      { target: "budgets-add", title: "Add more limits", body: "Give a category its own limit, like food or transport." },
    ],
  } satisfies Record<TourId, TourStep[]>,
};
