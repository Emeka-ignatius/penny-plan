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
  otherPersonHelp: string;
  navHome: string;
  navActivity: string;
  navReport: string;
  navPersonal: string;
  navInsights: string;
  navBudgets: string;
  navAdd: string;
  navSettings: string;
  navSignOut: string;
  navMain: string;
  safeOverline: string;
  setLimit: string;
  leftFor: (amount: string, period: "WEEK" | "MONTH", days: number) => string;
  streakLine: (days: number) => string;
  tipTitle: string;
  pennyLabel: string;
  pennyExamples: string[];
  seeAll: string;
  addTitle: string;
  addHint: string;
  logIt: string;
  checkThis: string;
  categoryLabel: string;
  chooseCategory: string;
  changeCategory: string;
  editTitle: string;
  delete: string;
  entryRemoved: string;
  dayTotal: (label: string, amount: string) => string;
  moreOlder: string;
  nothingOlder: string;
  back: string;
  dailyLimit: string;
  leftThisPeriod: (period: "WEEK" | "MONTH") => string;
  paceOnTrack: string;
  paceAhead: string;
  percentLeft: (pct: number) => string;
  viewBreakdown: string;
  paceTitle: string;
  paceSoFar: (spent: string, period: "week" | "month") => string;
  paceBefore: (label: string, amount: string) => string;
  quickLogsTitle: string;
  quickLogged: (what: string, amount: string) => string;
  weekMore: (n: number) => string;
  noSpendToday: string;
  noSpendDone: string;
  steadyWeek: string;
  restDayNote: string;
  milestoneNew: string;
  milestoneDismiss: string;
  milestonesTitle: string;
  milestonesIntro: string;
  milestonesSee: string;
  milestonesEarned: string;
  milestonesNext: string;
  milestonesNone: string;
  badgeInfo: Record<string, { name: string; how: string }>;
  wrapCardTitle: string;
  wrapCardBody: string;
  wrapOpen: string;
  wrapNotNow: string;
  wrapAllTitle: string;
  wrapAllNone: string;
  wrapNone: string;
  wrapBack: string;
  wrapNext: string;
  wrapHome: string;
  wrapUpdate: string;
  wrapUpdated: string;
  wrapOpenTitle: string;
  wrapOpenBody: string;
  wrapSpentTitle: string;
  wrapSpentNone: string;
  wrapMore: string;
  wrapLess: string;
  wrapSame: string;
  wrapWhere: string;
  wrapSpentEyebrow: string;
  wrapSpentBody: string;
  wrapTopEyebrow: string;
  wrapBiggestEyebrow: string;
  wrapBiggestBody: string;
  wrapQuiet: string;
  wrapStreakEyebrow: string;
  wrapStreakTitle: string;
  wrapThen: string;
  wrapDaysShort: string;
  wrapBadges: string;
  wrapNoBadges: string;
  wrapTipTitle: string;
  wrapCloseTitle: string;
  wrapCloseBody: string;
  wrapStep: string;
  wrapTapContinue: string;
  wrapTipMoreTitle: string;
  wrapTipMoreBody: string;
  wrapTipMoreBox: string;
  wrapTipKeepTitle: string;
  wrapTipTopTitle: string;
  wrapFresh: string;
  wrapShare: string;
  /** after the counts line when a wrap is shared: asks the friend to try PennyPlan */
  wrapShareInvite: string;
  /** the quiet line under the share buttons */
  wrapInvite: string;
  wrapShareImage: string;
  wrapImageSaved: string;
  wrapImageFailed: string;
  wrapShareText: string;
  wrapShareCopied: string;
  wrapStopShare: string;
  wrapShareFailed: string;
  wrapStopped: string;
  wrapScreenTitle: string;
  wrapKeysHint: string;
  wrapAgain: string;
  trustLine: string;
  whatsappPromptTitle: string;
  whatsappPromptBody: string;
  whatsappPromptSetUp: string;
  whatsappPromptNotNow: string;
  whatsappHint: string;
  whatsappHintLink: string;
  pasteLabel: string;
  pasteBlocked: string;
  chipsLabel: string;
  activitySubtitle: string;
  searchPlaceholder: string;
  clearSearch: string;
  periodAll: string;
  periodToday: string;
  periodWeek: string;
  periodMonth: string;
  typeAll: string;
  categoryAll: string;
  showing: (shown: number, total: number) => string;
  noMatchTitle: string;
  noMatchBody: string;
  clearFilters: string;
  exportLabel: string;
  exportReady: string;
  searchingOlder: string;
  edit: string;
  moreActions: string;
  entryCount: (n: number) => string;
  daySpent: (amount: string) => string;
  dayIn: (amount: string) => string;
  searchLabel: string;
  insightsSubtitle: string;
  periodLastWeek: string;
  periodLastMonth: string;
  insightsSpentTitle: Record<
    "week" | "last_week" | "month" | "last_month",
    string
  >;
  insightsTop: (name: string, percent: number) => string;
  insightsLess: (percent: number, before: string) => string;
  insightsMore: (percent: number, before: string) => string;
  insightsSame: (before: string) => string;
  insightsBeforeWas: (label: string, amount: string) => string;
  insightsNoneTitle: string;
  insightsNoneBody: string;
  insightsOfflineTitle: string;
  insightsOfflineBody: string;
  daysLoggedLine: (logged: number, total: number) => string;
  byDayTitle: string;
  busiestDay: (day: string, amount: string) => string;
  byCategoryTitle: string;
  everythingElse: string;
  receivedLine: (amount: string) => string;
  noteTitle: string;
  entriesLabel: string;
  daysLoggedLabel: string;
  kpiLeft: string;
  kpiLeftHint: (percent: number) => string;
  kpiLeftOver: string;
  kpiSafeHint: (days: number, perDay: string) => string;
  pacingTitle: string;
  pacingLine: (spent: string, entries: number, names: string, percent: number) => string;
  spentOnlyLine: (spent: string, entries: number) => string;
  sameDayLine: (thisAmount: string, day: string, lastAmount: string) => string;
  whenWords: Record<"today" | "week" | "last_week" | "month" | "last_month", string>;
  chargesTitle: string;
  chargesLine: (amount: string, count: number, when: string) => string;
  shareLabel: string;
  shareTitle: string;
  shareText: (headline: string, topCategory: string | null) => string;
  shareCopied: string;
  andJoin: (names: string[]) => string;
  speakLabel: string;
  speakDone: string;
  listening: (elapsed: string) => string;
  readingVoice: string;
  heardLabel: string;
  heardNoAmount: (text: string) => string;
  consentTitle: string;
  consentBody: string;
  consentAllow: string;
  consentNotNow: string;
  askThinking: string;
  askAiFrom: string;
  askTitle: string;
  askSubtitle: string;
  askPlaceholder: string;
  askButton: string;
  askQuick: string[];
  askQuickLabel: string;
  askFrom: string;
  askUnknown: string;
  askCategoryTotal: (amount: string, category: string, when: string, count: number) => string;
  askCategoryNone: (category: string, when: string) => string;
  askSpent: (amount: string, when: string, count: number) => string;
  askReceived: (amount: string, when: string) => string;
  askNothing: (when: string) => string;
  askNoneReceived: (when: string) => string;
  askTop: (category: string, amount: string, percent: number, when: string) => string;
  askSafeFallback: string;
  askStreakFallback: string;
  habitsTitle: string;
  habitsCount: (n: number) => string;
  habitsLook: string;
  chargesAdvice: string;
  habitRepeated: (label: string, amount: string, count: number, total: string, when: string) => string;
  habitLogging: (logged: number, target: number) => string;
  habitAhead: (left: string, days: number) => string;
  habitsNone: string;
  budgetsSubtitle: string;
  budgetsOverallTitle: string;
  budgetsCategoryTitle: string;
  budgetsEmptyTitle: string;
  budgetsEmptyBody: string;
  budgetAdd: string;
  budgetNewTitle: string;
  budgetEditTitle: string;
  budgetOf: (spent: string, limit: string) => string;
  budgetLeftLine: (amount: string, days: number) => string;
  budgetOverBy: (amount: string) => string;
  budgetNear: string;
  budgetAllSpending: string;
  budgetAppliesTo: string;
  budgetHowOften: string;
  budgetEveryWeek: string;
  budgetEveryMonth: string;
  budgetLimitLabel: (period: "WEEK" | "MONTH") => string;
  budgetNoSalary: string;
  budgetIncludesSub: string;
  budgetExists: string;
  budgetSaved: string;
  budgetRemoved: string;
  budgetRemove: string;
  budgetEdit: (name: string) => string;
  budgetFilterAll: string;
  budgetFilterOnTrack: string;
  budgetFilterLook: string;
  budgetUsedPct: (pct: number) => string;
  budgetPerDay: (amount: string, days: number) => string;
  budgetAdjust: string;
  budgetStartsAgain: (when: string) => string;
  budgetSetOverall: (period: "WEEK" | "MONTH") => string;
  budgetSetOverallBody: string;
  budgetTipNear: (name: string, pct: number, perDay: string, days: number) => string;
  budgetTipOver: (name: string, amount: string, when: string) => string;
  budgetTipSteady: string;
  budgetNothingHere: string;
  budgetNoneThisPeriod: (period: "WEEK" | "MONTH") => string;
  budgetSpentSoFar: string;
  budgetQuickLabel: string;
  budgetRaiseTo: (amount: string) => string;
  budgetRaisedTo: (amount: string) => string;
  budgetDaysToGo: (days: number) => string;
  budgetPacingLabel: string;
  budgetPacingWell: string;
  budgetLeftShort: (amount: string) => string;
  budgetOnComfortable: string;
  budgetRecordedSpent: (amount: string) => string;
  budgetRemainingOf: string;
  budgetBadge: (today: string, days: number) => string;
  tabType: string;
  tabReceipt: string;
  receiptTake: string;
  receiptChoose: string;
  receiptReading: string;
  receiptHint: string;
  receiptAlt: string;
  whenLabel: string;
  dateYesterday: string;
  dateChoose: string;
  moreCategories: string;
  saveAnother: string;
  pastePlaceholder: string;
  budgetQuickAdd: (amount: string) => string;
  budgetAddQuickLabel: string;
  budgetADay: (amount: string) => string;
  budgetCountsInTotal: string;
  budgetPlannedMore: (planned: string, limit: string) => string;
  budgetPlannedLine: (amount: string) => string;
  budgetAlreadySet: string;
  budgetChooseFirst: string;
  weekdayNames: string[];
  budgetHistoryTitle: (period: "WEEK" | "MONTH") => string;
  budgetHistoryLine: (under: number, of: number, period: "WEEK" | "MONTH") => string;
  budgetHistoryAverage: (percent: number) => string;
  budgetHistoryUnspent: (amount: string, period: "WEEK" | "MONTH") => string;
  budgetHistoryNotExact: string;
  budgetHistoryNoLimit: string;
  budgetHistoryBar: (when: string, percent: number | null, limit: string) => string;
  budgetEntriesCount: (n: number) => string;
  incomeTitle: string;
  incomeWeek: (amount: string) => string;
  incomeDay: (day: string, amount: string, times: number, weeks: number) => string;
  incomeNote: (weeks: number) => string;
  budgetTipWeekday: (name: string | null, amount: string, day: string, left: string) => string;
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
  offlineDraft:
    "No connection, so we couldn't read it for you. Check the amount and save. It will send when you're back online.",
  saved: "Saved",
  savedOnPhone: "Saved on your phone",
  undo: "Undo",
  undone: "Removed",
  recentTitle: "Recent",
  emptyList: "Nothing logged yet. Your first entry will show here.",
  waitingToSend: (n) =>
    `${n} ${plural(n, "entry is", "entries are")} saved on your phone, waiting to send`,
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
  otherPersonHelp: "Signing out keeps those entries on this phone, safe for their owner. Clearing them removes them for good.",
  otherPersonClear: "Clear and start fresh",
  navHome: "Home",
  navActivity: "Activity",
  navReport: "Report",
  navPersonal: "Personal",
  navInsights: "Insights",
  navBudgets: "Budgets",
  navAdd: "Add",
  navSettings: "Settings",
  navSignOut: "Sign out",
  navMain: "Main",
  safeOverline: "Safe to spend today",
  setLimit: "Set a weekly limit",
  leftFor: (amount, period, days) =>
    `${amount} left for the ${period === "WEEK" ? "week" : "month"} · ${days} ${days === 1 ? "day" : "days"} to go`,
  streakLine: (days) =>
    days <= 0
      ? "Log something today to start your streak"
      : `${days} ${days === 1 ? "day" : "days"} logged in a row`,
  tipTitle: "Penny's tip",
  pennyLabel: "What did you spend on?",
  pennyExamples: ["rice 4500", "bus 300 yesterday", "gave mama 5k"],
  seeAll: "See all",
  addTitle: "Add a spend",
  addHint: "Type it the way you say it.",
  logIt: "Log it",
  checkThis: "Check this",
  categoryLabel: "Category",
  chooseCategory: "Choose a category",
  changeCategory: "Change category",
  editTitle: "Edit entry",
  delete: "Delete",
  entryRemoved: "Removed",
  dayTotal: (label, amount) => `${label} · ${amount}`,
  moreOlder: "Show older entries",
  nothingOlder: "That's everything so far",
  back: "Back",
  dailyLimit: "Daily limit",
  leftThisPeriod: (period) =>
    period === "WEEK" ? "Left this week" : "Left this month",
  paceOnTrack: "On track",
  paceAhead: "A bit ahead of pace",
  percentLeft: (pct) => `${pct}% left`,
  viewBreakdown: "View budget breakdown",
  paceTitle: "Spending pace",
  paceSoFar: (spent, period) => `You spent ${spent} so far this ${period}.`,
  paceBefore: (label, amount) => `${label}: ${amount}.`,
  quickLogsTitle: "Quick logs",
  quickLogged: (what, amount) => `Logged ${what} ${amount}`,
  weekMore: (n) =>
    `${n} more ${n === 1 ? "day" : "days"} to reach this week's goal`,
  noSpendToday: "Nothing spent today",
  noSpendDone: "Noted. That counts as a logged day.",
  steadyWeek: "Steady week: you showed up on 5 days or more.",
  restDayNote: "A rest day kept your streak going.",
  milestoneNew: "New milestone",
  milestoneDismiss: "Thanks",
  milestonesTitle: "Milestones",
  milestonesIntro: "Small wins for looking after your diary. They are about showing up, never about how much you spend.",
  milestonesSee: "See milestones",
  milestonesEarned: "Earned",
  milestonesNext: "Still to come",
  milestonesNone: "Your first one is waiting. Write down anything you spend.",
  badgeInfo: {
    FIRST_NOTE: { name: "First note", how: "You wrote down your first entry." },
    FIRST_RECEIPT: { name: "First receipt", how: "You added your first receipt." },
    STEADY_WEEK: { name: "Steady week", how: "You logged on 5 days in one week." },
    STREAK_3: { name: "3 days in a row", how: "You logged three days in a row." },
    STREAK_7: { name: "7 days in a row", how: "You logged seven days in a row." },
    STREAK_14: { name: "14 days in a row", how: "You logged fourteen days in a row." },
    STREAK_30: { name: "30 days in a row", how: "You logged thirty days in a row." },
    STREAK_60: { name: "60 days in a row", how: "You logged sixty days in a row." },
    STREAK_100: { name: "100 days in a row", how: "You logged one hundred days in a row." },
    STREAK_365: { name: "A whole year", how: "You logged 365 days in a row." },
    FULL_MONTH: { name: "Full month", how: "You logged on 25 days in one month." },
    BUDGET_SET: { name: "Budget set", how: "You set your first budget." },
    BACK_AGAIN: { name: "Back again", how: "You came back after a week away. Welcome back." },
    FIRST_DEBT_CLEARED: { name: "First debt cleared", how: "You kept going until a debt was cleared." },
    DEBT_FREE: { name: "Debt free", how: "Every debt you were keeping track of is cleared." },
  },
  wrapCardTitle: "Your {month} wrap is ready",
  wrapCardBody: "See how the month went.",
  wrapOpen: "View your wrap",
  wrapNotNow: "Not now",
  wrapAllTitle: "Your wraps",
  wrapAllNone: "Your first wrap appears after a month in which you log on at least 5 days.",
  wrapNone: "There is no wrap for that month. A wrap needs at least 5 logged days in a finished month.",
  wrapBack: "Back",
  wrapNext: "Next",
  wrapHome: "Back to Home",
  wrapUpdate: "Update this wrap",
  wrapUpdated: "Wrap updated",
  wrapOpenTitle: "You showed up on {n} of {days} days",
  wrapOpenBody: "{month}, in your own numbers.",
  wrapSpentTitle: "You spent {amount}",
  wrapSpentNone: "No spending was logged",
  wrapMore: "{amount} more than the month before",
  wrapLess: "{amount} less than the month before",
  wrapSame: "About the same as the month before",
  wrapWhere: "Where it went",
  wrapSpentEyebrow: "In {month}",
  wrapSpentBody: "Every naira you logged, added up.",
  wrapTopEyebrow: "Top {n}",
  wrapBiggestEyebrow: "Your biggest day",
  wrapBiggestBody: "Big days happen. Knowing which one is the win.",
  wrapQuiet: "A quiet stretch: {n} days in a row, {from} to {to}",
  wrapStreakEyebrow: "Your best streak",
  wrapStreakTitle: "{n} days in a row",
  wrapThen: "Then",
  wrapDaysShort: "{n} days",
  wrapBadges: "Milestones this month",
  wrapNoBadges: "No new milestones this month. They come as you keep showing up.",
  wrapTipTitle: "One thing to try",
  wrapCloseTitle: "See you next month",
  wrapCloseBody: "Every note you add makes the next wrap truer.",
  wrapStep: "{i} of {n}",
  wrapTapContinue: "Tap to continue",
  wrapTipMoreTitle: "Log a few more days in {month}",
  wrapTipMoreBody: "The more days you log, the more next month's wrap can show you.",
  wrapTipMoreBox: "Tip: turn on a daily reminder for each evening",
  wrapTipKeepTitle: "Keep it going",
  wrapTipTopTitle: "Keep it in view",
  wrapFresh: "A fresh page",
  wrapShare: "Share my wrap",
  wrapShareInvite: "Know someone whose salary disappears? Try PennyPlan.",
  wrapInvite: "Know someone whose salary disappears? Share PennyPlan.",
  wrapShareImage: "Share as a picture",
  wrapImageSaved: "Picture saved. Post it on WhatsApp from your gallery.",
  wrapImageFailed: "We could not make the picture just now. Try again.",
  wrapShareText: "I showed up on {n} of {days} days in {month} with PennyPlan.",
  wrapShareCopied: "Copied. Paste it anywhere.",
  wrapStopShare: "Stop sharing this wrap",
  wrapShareFailed: "We could not make a link just now. Try again.",
  wrapStopped: "Sharing stopped. The link no longer works.",
  wrapScreenTitle: "Your {month} {wrap}",
  wrapKeysHint: "Use ← → keys or click to move",
  wrapAgain: "Watch again",
  whatsappPromptTitle: "Log it on WhatsApp",
  whatsappPromptBody: "Send “bus 300”, a receipt photo or a voice note to PennyPlan on WhatsApp, and it lands in your diary.",
  whatsappPromptSetUp: "Set it up",
  whatsappPromptNotNow: "Not now",
  whatsappHint: "You can also log it by sending a message on WhatsApp.",
  whatsappHintLink: "Set up WhatsApp",
  trustLine:
    "Only you can see your entries. PennyPlan records your spending and never holds your money.",
  pasteLabel: "Paste",
  pasteBlocked:
    "We couldn't reach your clipboard. Press and hold in the box, then choose Paste.",
  chipsLabel: "Quick add",
  activitySubtitle: "Everything you've logged, newest first.",
  searchPlaceholder: "Search notes, names, categories or amounts",
  clearSearch: "Clear search",
  periodAll: "All time",
  periodToday: "Today",
  periodWeek: "This week",
  periodMonth: "This month",
  typeAll: "All",
  categoryAll: "All categories",
  showing: (shown, total) =>
    shown === total
      ? `${shown} ${shown === 1 ? "entry" : "entries"}`
      : `Showing ${shown} of ${total}`,
  noMatchTitle: "Nothing matches that",
  noMatchBody: "Try a different word, or clear the filters.",
  clearFilters: "Clear filters",
  exportLabel: "Export",
  exportReady: "Your spreadsheet is ready",
  searchingOlder: "Looking through older entries…",
  edit: "Edit",
  moreActions: "More actions",
  entryCount: (n) => `${n} ${n === 1 ? "entry" : "entries"}`,
  daySpent: (amount) => `${amount} spent`,
  dayIn: (amount) => `+${amount} in`,
  searchLabel: "Search",
  insightsSubtitle: "Where your money went, in plain words.",
  periodLastWeek: "Last week",
  periodLastMonth: "Last month",
  insightsSpentTitle: {
    week: "Spent this week",
    last_week: "Spent last week",
    month: "Spent this month",
    last_month: "Spent last month",
  },
  insightsTop: (name, percent) => `Most of it went on ${name} (${percent}%).`,
  insightsLess: (percent, before) => `That is ${percent}% less than ${before}.`,
  insightsMore: (percent, before) => `That is ${percent}% more than ${before}.`,
  insightsSame: (before) => `About the same as ${before}.`,
  insightsBeforeWas: (label, amount) => `${label}: ${amount} in total.`,
  insightsNoneTitle: "Nothing spent in this period yet",
  insightsNoneBody: "Log a spend and it will show up here.",
  insightsOfflineTitle: "These numbers need a connection",
  insightsOfflineBody:
    "Your entries are safe on this phone. Reconnect to see this page.",
  daysLoggedLine: (logged, total) =>
    `You logged on ${logged} of ${total} days.`,
  byDayTitle: "Day by day",
  busiestDay: (day, amount) => `Your busiest day was ${day}, with ${amount}.`,
  byCategoryTitle: "Where it went",
  everythingElse: "Everything else",
  receivedLine: (amount) => `You received ${amount}.`,
  noteTitle: "Penny's note",
  entriesLabel: "Entries",
  daysLoggedLabel: "Days logged",
  kpiLeft: "Left from what came in",
  kpiLeftHint: (percent) => `${percent}% of what came in`,
  kpiLeftOver: "More went out than came in",
  kpiSafeHint: (days, perDay) => `${days} ${days === 1 ? "day" : "days"} left · ${perDay} a day`,
  pacingTitle: "In a sentence",
  pacingLine: (spent, entries, names, percent) => `You spent ${spent} across ${entries} ${entries === 1 ? "entry" : "entries"}. ${names} made up ${percent}% of it.`,
  spentOnlyLine: (spent, entries) => `You spent ${spent} across ${entries} ${entries === 1 ? "entry" : "entries"}.`,
  sameDayLine: (thisAmount, day, lastAmount) => `Today you've spent ${thisAmount}. Last ${day} it was ${lastAmount}.`,
  whenWords: { today: "today", week: "this week", last_week: "last week", month: "this month", last_month: "last month" },
  chargesTitle: "Small costs add up",
  chargesLine: (amount, count, when) => `You paid ${amount} in POS and bank charges across ${count} ${count === 1 ? "entry" : "entries"} ${when}.`,
  shareLabel: "Share my week",
  shareTitle: "My week on PennyPlan",
  shareText: (headline, topCategory) => (topCategory ? `${headline}. Most of my spending went on ${topCategory}.` : `${headline}.`),
  shareCopied: "Copied. Paste it wherever you like.",
  askTitle: "Ask Penny",
  askSubtitle: "Answers come from your own entries.",
  askPlaceholder: 'Try "how much on food this month?"',
  askButton: "Ask",
  askQuick: ["How much did I spend this week?", "What did I spend the most on this month?", "Am I on track today?"],
  askQuickLabel: "Quick questions",
  askFrom: "From your entries",
  askUnknown: "I can tell you what you spent or received, on what, and when. Try one of the questions below.",
  askCategoryTotal: (amount, category, when, count) => `You spent ${amount} on ${category} ${when}, across ${count} ${count === 1 ? "entry" : "entries"}.`,
  askCategoryNone: (category, when) => `You haven't logged anything on ${category} ${when}.`,
  askSpent: (amount, when, count) => `You spent ${amount} ${when}, across ${count} ${count === 1 ? "entry" : "entries"}.`,
  askReceived: (amount, when) => `You received ${amount} ${when}.`,
  askNothing: (when) => `You haven't logged any spending ${when}.`,
  askNoneReceived: (when) => `You haven't logged any money in ${when}.`,
  askTop: (category, amount, percent, when) => `Most of your spending ${when} went on ${category}: ${amount} (${percent}%).`,
  askSafeFallback: "Open Home to see today's safe-to-spend number.",
  askStreakFallback: "I couldn't reach your streak right now. Try again when you're online.",
  habitsTitle: "Habits worth a look",
  habitsCount: (n) => `${n} ${n === 1 ? "thing" : "things"} to look at`,
  habitsLook: "See these entries",
  chargesAdvice: "Fewer, larger withdrawals usually mean fewer charges.",
  habitRepeated: (label, amount, count, total, when) => `You logged ${label} ${amount} ${count} times ${when}: ${total} in total. Small spends add up.`,
  habitLogging: (logged, target) => `You've logged ${logged} of ${target} days this week. A quick note each day keeps these numbers true.`,
  habitAhead: (left, days) => `You're a bit ahead of pace on your limit. ${left} is left for ${days} ${days === 1 ? "day" : "days"}.`,
  habitsNone: "Nothing stands out yet. Keep logging and tips will show up here.",
  budgetsSubtitle: "Pick a limit for a week or a month, and see how much is left.",
  budgetsOverallTitle: "All your spending",
  budgetsCategoryTitle: "By category",
  budgetsEmptyTitle: "No budgets yet",
  budgetsEmptyBody: "A budget is a limit you pick for the week or month. Start with one for all your spending.",
  budgetAdd: "Add a budget",
  budgetNewTitle: "Add a budget",
  budgetEditTitle: "Change budget",
  budgetOf: (spent, limit) => `${spent} of ${limit}`,
  budgetLeftLine: (amount, days) => `${amount} left · ${days} ${days === 1 ? "day" : "days"} to go`,
  budgetOverBy: (amount) => `Over by ${amount}`,
  budgetNear: "Nearly used up",
  budgetAllSpending: "All spending",
  budgetAppliesTo: "What is it for?",
  budgetHowOften: "How often?",
  budgetEveryWeek: "Every week",
  budgetEveryMonth: "Every month",
  budgetLimitLabel: (period) => (period === "WEEK" ? "Limit for the week (₦)" : "Limit for the month (₦)"),
  budgetNoSalary: "No salary needed. Pick an amount that feels right, and change it any time.",
  budgetIncludesSub: "Includes everything under it, like bus and keke for Transport.",
  budgetExists: "You already have a budget for this. Change its amount instead.",
  budgetSaved: "Budget saved",
  budgetRemoved: "Budget removed",
  budgetRemove: "Remove budget",
  budgetEdit: (name) => `Change ${name} budget`,
  budgetFilterAll: "All",
  budgetFilterOnTrack: "On track",
  budgetFilterLook: "Needs a look",
  budgetUsedPct: (pct) => `${pct}% used`,
  budgetPerDay: (amount, days) => `About ${amount} a day for ${days} ${days === 1 ? "day" : "days"}`,
  budgetAdjust: "Adjust limit",
  budgetStartsAgain: (when) => `Starts again ${when}`,
  budgetSetOverall: (period) => (period === "WEEK" ? "Set a weekly limit" : "Set a monthly limit"),
  budgetSetOverallBody: "One limit for all your spending is the easiest place to start.",
  budgetTipNear: (name, pct, perDay, days) => `${name} is ${pct}% used with ${days} ${days === 1 ? "day" : "days"} to go. About ${perDay} a day keeps you inside it.`,
  budgetTipOver: (name, amount, when) => `${name} is ${amount} over this ${when}. Want to adjust the limit?`,
  budgetTipSteady: "You're inside every limit so far. Nice and steady.",
  budgetNothingHere: "Nothing here right now.",
  budgetSpentSoFar: "Spent so far",
  budgetQuickLabel: "Change the limit in one tap",
  budgetRaiseTo: (amount) => `Raise to ${amount}`,
  budgetRaisedTo: (amount) => `Limit is now ${amount}`,
  budgetDaysToGo: (days) => `${days} ${days === 1 ? "day" : "days"} to go`,
  budgetPacingLabel: "How it is going",
  budgetPacingWell: "Pacing well",
  budgetLeftShort: (amount) => `${amount} left`,
  budgetOnComfortable: "On comfortable track",
  budgetRecordedSpent: (amount) => `${amount} logged so far`,
  budgetRemainingOf: "remaining of",
  weekdayNames: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  budgetHistoryTitle: (period) => (period === "WEEK" ? "How your last weeks went" : "How your last months went"),
  budgetHistoryLine: (under, of, period) => `You stayed within your limit in ${under} of the last ${of} ${period === "WEEK" ? "weeks" : "months"}.`,
  budgetHistoryAverage: (percent) => `${percent}% of your limit used on average`,
  budgetHistoryUnspent: (amount, period) => `${amount} was left under your limit across these ${period === "WEEK" ? "weeks" : "months"}.`,
  budgetHistoryNotExact: "Some older limits were set before we kept a record of changes, so those bars may be a little off.",
  budgetHistoryNoLimit: "No limit then",
  budgetHistoryBar: (when, percent, limit) => (percent === null ? `${when}: no limit then` : `${when}: ${percent}% of ${limit} used`),
  budgetEntriesCount: (n) => `${n} ${n === 1 ? "entry" : "entries"} logged`,
  incomeTitle: "When money usually comes in",
  incomeWeek: (amount) => `About ${amount} in a usual week`,
  incomeDay: (day, amount, times, weeks) => `${day}s · about ${amount} · ${times} of ${weeks} weeks`,
  incomeNote: (weeks) => `From what you logged in the last ${weeks} weeks.`,
  budgetTipWeekday: (name, amount, day, left) => `You usually spend about ${amount} on ${day}s${name ? ` on ${name}` : ""}. You have ${left} left.`,
  budgetQuickAdd: (amount) => `+${amount}`,
  budgetAddQuickLabel: "Add to the amount",
  budgetADay: (amount) => `About ${amount} a day`,
  budgetCountsInTotal: "Spending here also counts toward your limit for all spending.",
  budgetPlannedMore: (planned, limit) => `Your category limits add up to ${planned}, more than your ${limit} for all spending. That is fine, just good to know.`,
  budgetPlannedLine: (amount) => `Category limits add up to ${amount}`,
  budgetAlreadySet: "Already set · tap to change",
  budgetChooseFirst: "Choose what it is for. Tap one that is already set to change it.",
  tabType: "Type",
  tabReceipt: "Receipt",
  receiptTake: "Take a photo",
  receiptChoose: "Choose a photo or PDF",
  receiptReading: "Reading your receipt…",
  receiptHint: "Lay it flat, in good light, with the total in view.",
  receiptAlt: "Your receipt",
  whenLabel: "When",
  dateYesterday: "Yesterday",
  dateChoose: "Pick a day",
  moreCategories: "More",
  saveAnother: "Log it and add another",
  pastePlaceholder: "Paste a message or bank alert here",
  budgetBadge: (today, days) => `${today} · ${days} ${days === 1 ? "day" : "days"} to go`,
  budgetNoneThisPeriod: (period) => (period === "WEEK" ? "No weekly budgets yet." : "No monthly budgets yet."),
  speakLabel: "Speak",
  speakDone: "Done",
  listening: (elapsed) => `Listening… ${elapsed}. Tap Done when you finish.`,
  readingVoice: "Reading what you said…",
  heardLabel: "We heard:",
  heardNoAmount: (text) => `We heard “${text}”, but couldn't find an amount. Add one, like "bus 300".`,
  consentTitle: "Let Penny use AI?",
  consentBody: "For voice and receipts, we send your recording or photo to a service that reads it, and we don't keep it. For questions, we send your question with names and numbers removed. Your entries are never sent. You can change this in settings.",
  consentAllow: "Allow",
  consentNotNow: "Not now",
  askThinking: "Thinking…",
  askAiFrom: "Worked out from your own numbers",
  andJoin: (names) => (names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`),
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
  pennyLabel: "Wetin you spend money on?",
  addHint: "Type am as you dey talk am.",
  logIt: "Log am",
  navAdd: "Add",
  allSaved: "Everything don save",
  recentTitle: "Wetin you do recently",
  activitySubtitle: "Everything wey you don log, newest first.",
  noMatchTitle: "Nothing match that one",
  emptyList: "You never log anything. Your first one go show here.",
  safeTitle: "Wetin you fit spend today",
  leftToday: "Wetin remain today",
  spentToday: "Wetin you don spend today",
  budgetsSubtitle: "Choose how much you fit spend for week or month, and see wetin remain.",
  budgetAdd: "Add budget",
  budgetNoSalary: "You no need salary. Choose amount wey sweet you, and you fit change am any time.",
};

/** The English words, for the language system to read (see lib/i18n/areas/home.ts). */
export const homeCopyEnglish: HomeCopy = EN;

export const homeCopy = (lang: Lang): HomeCopy => (lang === "PCM" ? PCM : EN);
