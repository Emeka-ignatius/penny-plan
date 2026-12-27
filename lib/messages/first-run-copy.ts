/**
 * The words on the DESKTOP version of sign-in and setup: the left panel, the step list, the live previews, and the faint
 * hints floating in the background. One place, so the wording stays plain and first-run-copy.test.ts can check it. The
 * floating hints and sample amounts are examples of what PennyPlan shows, not real figures.
 */
export interface DecorHint {
  label: string;
  amount?: string;
}

export const firstRunCopy = {
  // sign-in: the left panel
  tagline: "Type it, say it, or forward it. Every naira lands in one diary.",
  points: ["We never hold or move your money", "No bank login, no PIN, no password", "Only you can see your entries"],

  // setup: the step list down the left
  steps: [
    { title: "About you", hint: "Name and language" },
    { title: "Money in", hint: "How often you get paid" },
    { title: "Money channels", hint: "Where your money lives" },
    { title: "First log", hint: "Under a minute" },
  ],
  // the step list on the business paths
  stepBusiness: { title: "Your business", hint: "Name and start date" },
  stepMoney: { title: "Your own money", hint: "How it comes in" },
  stepSale: { title: "First sale", hint: "Under a minute" },
  stepEyebrow: (n: number, total: number) => `Step ${n} of ${total}`,
  channelsDone: (n: number) => (n === 0 ? "None added yet" : `${n} added`),

  // setup: the live previews on the left
  previewLabel: "Preview",
  previewGreeting: "Good morning",
  previewChannelsLabel: "Preview · All your money, one diary",
  previewChannelsHint: "You'll tag each spend with one of these. We never connect to them.",
  previewChannelsEmpty: "Pick the places you keep money and they show up here.",
  previewIncome: {
    DAILY: "Resets every morning, based on what came in",
    WEEKLY: "Resets every week, based on what came in",
    MONTHLY: "Resets every month, based on what came in",
    IRREGULAR: "Adjusts as money comes in",
  },
  previewIncomeIdle: "Resets based on what came in",
  pickedCount: (n: number) => (n === 0 ? "Nothing picked yet" : `${n} picked`),

  // last step: where the first spend lands
  safeLabel: "Safe to spend today",
  safeSample: "₦3,200",
  landsLabel: "This is where it lands",
  updatedNow: "Updated just now",
  justNow: "Just now",
  todayTotal: (amount: string) => `Today · ${amount}`,
  nextSpend: "Your next spend shows up here",

  // faint hints floating behind the form, by screen
  decor: {
    signIn: [{ label: "Keke · Cash", amount: "₦400" }, { label: "gave mama 5k" }, { label: "Rice · OPay", amount: "₦4,500" }],
    name: [{ label: "Wetin you spend?" }, { label: "Me ka kashe?" }, { label: "Kí lo ná?" }],
    income: [{ label: "Sales today · Cash", amount: "+₦12,000" }],
    channels: [{ label: "PalmPay" }, { label: "Moniepoint" }, { label: "POS cash-out", amount: "₦10,000" }],
    first: [{ label: "fuel 3k for gen" }, { label: "data 1000" }],
  } satisfies Record<string, DecorHint[]>,
};

export type DecorVariant = keyof typeof firstRunCopy.decor;
