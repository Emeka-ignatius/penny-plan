/**
 * The two full-screen asks: "turn on notifications" and "put PennyPlan on your home screen". Short, warm and clear about
 * what the person gets. One place, so primer-copy.test.ts can check it. English for now; the Pidgin version needs a native
 * speaker's review. The example notifications are pictures of what PennyPlan sends, not real figures.
 */
export const primerCopy = {
  close: "Not now",

  notify: {
    title: "Stay on top of your money",
    body: "PennyPlan can remind you to log what you spend, and warn you before a budget runs out. Choose what you'd like.",
    all: "Enable notifications",
    important: "Only important ones",
    importantHint: "Important ones are the warnings that a budget is nearly used up.",
    turningOn: "Turning on…",
    samples: [
      { title: "Time to log today", body: "You haven't logged anything yet. It takes five seconds.", when: "now" },
      { title: "Your Food budget is nearly used up", body: "You've used 90% of it this week.", when: "1h ago" },
    ],
    doneTitle: "Notifications are on",
    doneAll: "We'll remind you in the evening, around the time you usually log, and warn you about your budgets. Change what you get anytime in Settings.",
    doneImportant: "We'll warn you when a budget is nearly used up. Change what you get anytime in Settings.",
    emailAlso: "Also email them to me",
    emailDone: "Done. They will reach your email too.",
    done: "Done",
    gotIt: "Got it",
  },

  install: {
    title: "Put PennyPlan on your home screen",
    body: "Open it in one tap, use it even with no signal, and get your reminders. It takes a few seconds and uses almost no space.",
    install: "Install PennyPlan",
    installing: "Installing…",
    later: "Maybe later",
    iosSteps: ["Tap the Share button in Safari.", "Choose “Add to Home Screen”.", "Tap Add, then open PennyPlan from your home screen."],
    iosDone: "Got it",
  },
};
