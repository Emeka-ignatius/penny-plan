/**
 * Everything the first-run setup says. One place, so the wording stays plain and kind and onboarding-copy.test.ts can
 * check it. English for now; the Pidgin version needs a native speaker's review before it ships, and the sample phrases
 * under each language (Yoruba, Igbo, Hausa) need the same review.
 */
export const onboardingCopy = {
  stepOf: (n: number, total: number) => `${n} of ${total}`,
  back: "Back",
  continue: "Continue",
  saving: "Saving…",
  couldNotSave: "We couldn't save that just now. What you chose is still here. Check your connection and try again.",

  nameTitle: "What should we call you?",
  nameLabel: "Your first name",
  namePlaceholder: "Ada",
  nameNeeded: "Add your first name so we can greet you.",
  languageTitle: "Which language feels most like you?",
  languageHint: "You can talk to PennyPlan in it. Change it anytime.",
  languages: {
    EN: { name: "English", sample: "What did you spend?" },
    PCM: { name: "Pidgin", sample: "Wetin you spend?" },
    YO: { name: "Yorùbá", sample: "Kí lo ná?" },
    IG: { name: "Igbo", sample: "Gịnị ka ị mefuru?" },
    HA: { name: "Hausa", sample: "Me ka kashe?" },
  },

  // Screen 1: what they will use it for (asked only where the server has Business mode)
  useTitle: "What will you use PennyPlan for?",
  useHint: "You can change this later in Settings.",
  useNeeded: "Pick one to carry on.",
  uses: {
    PERSONAL: { label: "My spending", hint: "My own money" },
    BUSINESS: { label: "My business", hint: "What I sell and spend" },
    BOTH: { label: "Both", hint: "Kept apart" },
  },

  // Screen 2 on the business paths
  bizTitle: "Tell us about your business.",
  bizHint: "A name and what you sell to start. Change them later in Settings.",
  // What you sell (B2-SetupBusiness). REQUIRED (owner, 29 Dec 2026): Continue waits for one; Other is the way out.
  bizSells: "What you sell",
  bizSellsNeeded: "Pick what you sell to carry on. Not here? Pick Other.",
  bizMoneySkip: "Skip, add it later",
  // Screen 3 for business only (B3-Channels)
  bizChannelsTitle: "Where do your sales and costs go?",
  bizChannelsHint: "Where customers pay you, and where you pay suppliers from. We won't connect to them, it just helps you tag each sale and cost.",
  bizName: "Business name",
  bizNamePlaceholder: "Ike's Kitchen",
  bizStarted: "When did you start?",
  bizMoney: "Money you put in to start",
  bizMoneyHint: "Your own money that went into the business. Leave it empty to add it later.",
  bizMoneyPlaceholder: "Optional",
  bizTrust: "PennyPlan only keeps the record. It never holds your money.",
  bizNeedsConnection: "We need a connection to set up your business. Your answers are kept.",
  bizAlready: (name: string | null) => (name ? `${name} is set up.` : "Your business is set up."),

  // Screen 3 for Both: their own money on one screen
  moneyTitle: "Money in, and where it lives",
  moneyIncome: "How money comes in",
  moneyHint: "This sets what's safe for you to spend.",
  moneyWhere: "Where your money lives",
  moneyWhereHint: "Pick all that apply, business and personal.",
  moneyMore: "Show more places",

  // Getting the business ready (B3-SettingUp), between the last question and the first sale
  setupTitle: (business: string | null, name?: string | null) => (business && name ? `Getting ${business} ready, ${name}` : business ? `Getting ${business} ready` : "Getting your business ready"),
  setupBody: "Putting your sales places and business categories in place.",
  setupPlaces: (names: string | null) => (names ? `Adding ${names}` : "Adding your sales places"),
  setupCategories: "Setting up your business categories",
  setupHome: "Building your business home",
  setupDone: "You're set. Log your first sale",
  setupOffline: "Saved on your phone first, so this works with no signal.",

  // The last screen on the business paths: the first sale or cost
  saleTitleLead: "Now log your ",
  saleTitleAccent: "first sale.",
  saleHint: "Something you sold today, or a cost. Type it or just say it.",
  saleKind: "Sale or cost",
  saleTab: "Sale",
  costTab: "Cost",
  saleLabel: "What did you sell?",
  costLabel: "What did you spend on?",
  salePlaceholder: "sold 15000",
  costPlaceholder: "gas 6000",
  costFor: "What was it for?",
  costForNeeded: "Pick what this cost was for.",
  saleNeedsAmount: "Add one amount, like sold 15000.",
  saleRead: "We read",
  saleSkip: "Skip for now",

  incomeTitle: (name: string | null) => (name ? `How does money come in, ${name}?` : "How does money come in?"),
  incomeHint: "This sets how we work out what's safe to spend. Pick what's closest. You can change it later.",
  income: {
    DAILY: { label: "Every day", hint: "Trading, riding, daily jobs" },
    WEEKLY: { label: "Every week", hint: "Weekly pay or contract work" },
    MONTHLY: { label: "Every month", hint: "A monthly salary" },
    IRREGULAR: { label: "It varies", hint: "Side gigs, allowance, a mix" },
  },

  channelsTitle: "Where does your money live?",
  channelsHint: "Pick all that apply. We won't connect to them, it just helps you tag each spend.",
  groupWallets: "Wallets",
  groupBanks: "Banks",
  groupOff: "Off the app",
  addAnother: "Add another",
  // what to type, by section: a bank is saved as a bank and a wallet as a wallet
  addPlaceholder: { WALLET: "Name it, like Paga", BANK: "Name it, like Globus Bank", OFF: "Name it, like a thrift group" },
  addButton: "Add",
  addNeedsName: "Give it a name with at least 2 letters.",
  picked: (names: string[]) => (names.length === 0 ? "Nothing picked yet. You can add these later." : `${names.length} picked · ${names.slice(0, 4).join(", ")}${names.length > 4 ? "…" : ""}`),
  finish: "Finish setup",
  finishing: "Setting up…",

  welcome: (name: string | null) => (name ? `You're in, ${name}` : "You're in"),
  firstTitle: "Now log your first spend.",
  // the same headline in two parts, so a wide screen can colour the last words
  firstTitleLead: "Now log your ",
  firstTitleAccent: "first spend.",
  firstHint: "Anything you paid for today. Type it or just say it.",
  firstLabel: "What did you spend on?",
  firstPlaceholder: "airtime 500",
  speak: "Say it",
  tryOne: "Or try one of these",
  examples: ["bus 300", "rice 4500", "gave mama 5k"],
  logIt: "Log it",
  logging: "Logging…",
  later: "I'll do it later",
  needsAmount: "Add an amount, like bus 300.",
  today: "Today",
  trust: "Only you can see your entries. We never hold or move your money.",
  // the one-line version, for the footer of the wide-screen last step
  whatsappNext: "Next time you can send this on WhatsApp too.",
  trustShort: "Only you can see your entries.",
};

export type OnboardingCopy = typeof onboardingCopy;
