import type { Lang } from "./messages";

/**
 * Everything the Settings screens say that is not a problem message (problems come from messages.ts). One place, so the
 * wording stays plain and kind and settings-copy.test.ts can check it. Pidgin lines are a first pass and need a native
 * speaker's review before launch; anything not written in Pidgin shows in English.
 */
export interface SettingsCopy {
  title: string;
  subtitle: string;
  backToSettings: string;
  settingSaved: string;
  sectionYou: string;
  sectionMoney: string;
  sectionApp: string;

  // the list on the main Settings page
  rowProfile: string;
  rowChannels: string;
  rowChannelsHint: (n: number) => string;
  rowCategories: string;
  rowCategoriesHint: string;
  rowNotifications: string;
  rowNotificationsHint: (on: number, of: number) => string;
  rowPrivacy: string;
  rowPrivacyHint: string;
  rowPhone: string;
  rowPhoneHint: string;
  rowAbout: string;
  signOut: string;

  // appearance
  appearanceTitle: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;

  // profile
  profileTitle: string;
  nameLabel: string;
  incomeLabel: string;
  incomeOptions: { DAILY: string; WEEKLY: string; MONTHLY: string; IRREGULAR: string };
  languageLabel: string;
  languageEN: string;
  languagePCM: string;
  zoneLabel: string;
  zoneHint: string;
  zoneUsePhone: (place: string) => string;
  signedInAs: string;
  signInNote: string;

  // money channels
  channelsTitle: string;
  channelsIntro: string;
  channelsEmpty: string;
  channelsQuickLabel: string;
  channelsAddOwn: string;
  channelsAddTitle: string;
  channelsEditTitle: string;
  channelNameLabel: string;
  channelNameNeeded: string;
  channelNameTaken: string;
  channelKindLabel: string;
  channelKinds: { BANK: string; WALLET: string; CASH: string; AJO: string; OTHER: string };
  channelOpeningLabel: string;
  channelOpeningHint: string;
  channelAdded: (name: string) => string;
  channelRemoveTitle: (name: string) => string;
  channelRemoveBody: string;
  channelRemoved: (name: string) => string;
  remove: string;
  removing: string;
  keepIt: string;

  // categories
  categoriesTitle: string;
  categoriesIntro: string;
  categoriesYours: string;
  categoriesBuiltIn: string;
  categoriesNoneOwn: string;
  categoryAdd: string;
  categoryEditTitle: string;
  categoryNameLabel: string;
  categoryNameNeeded: string;
  categoryNameTaken: string;
  categoryKindLabel: string;
  categoryKinds: { EXPENSE: string; INCOME: string };
  categoryUnderLabel: string;
  categoryUnderNone: string;
  categoryAdded: (name: string) => string;
  categoryRenamed: string;
  categoryRemoveTitle: (name: string) => string;
  categoryRemoveBody: string;
  categoryRemoved: (name: string) => string;

  // reminders and alerts
  notifTitle: string;
  notifIntro: string;
  notifNote: string;
  notifTypes: { DAILY_REMINDER: { name: string; hint: string }; OVERSPENDING_ALERT: { name: string; hint: string }; WEEKLY_DIGEST: { name: string; hint: string } };
  notifEmail: string;
  notifEmailNeeded: string;
  quietTitle: string;
  quietHint: string;
  quietSwitch: string;
  quietFrom: string;
  quietUntil: string;
  quietSave: string;
  quietSaved: string;
  quietBad: string;

  // privacy and data
  privacyTitle: string;
  choicesTitle: string;
  aiLabel: string;
  aiHint: string;
  marketingLabel: string;
  marketingHint: string;
  agreedTerms: (when: string) => string;
  agreedPrivacy: (when: string) => string;
  notAgreedYet: string;
  yourDataTitle: string;
  downloadEntries: string;
  downloadEntriesHint: string;
  downloadAll: string;
  downloadAllHint: string;
  downloadReady: string;
  deleteTitle: string;
  deleteHint: string;
  deleteDialogTitle: string;
  deleteDialogBody: string;
  deleteWaiting: (n: number) => string;
  deleteTypeLabel: (phrase: string) => string;
  deleteButton: string;
  deleteBusy: string;
  deleteKeep: string;
  deleteDone: string;

  // on this phone
  phoneTitle: string;
  phoneIntro: string;
  phoneOnline: string;
  phoneOffline: string;
  sendNow: string;
  sendingNow: string;
  sentNow: string;
  installTitle: string;
  installHint: string;
  installButton: string;
  installedLine: string;
  installIOS: string;

  // about
  aboutTitle: string;
  aboutBody: string;
}

const EN: SettingsCopy = {
  title: "Settings",
  subtitle: "Make PennyPlan work the way you do.",
  backToSettings: "Settings",
  settingSaved: "Saved",
  sectionYou: "You",
  sectionMoney: "Your money",
  sectionApp: "The app",

  rowProfile: "Profile",
  rowChannels: "Where your money lives",
  rowChannelsHint: (n) => (n === 0 ? "Add the banks, wallets and cash you use" : `${n} added`),
  rowCategories: "Categories",
  rowCategoriesHint: "Your own ways to sort spending",
  rowNotifications: "Reminders and alerts",
  rowNotificationsHint: (on, of) => `${on} of ${of} on`,
  rowPrivacy: "Privacy and your data",
  rowPrivacyHint: "Your choices, a copy of your data, delete",
  rowPhone: "On this phone",
  rowPhoneHint: "Saved entries and sending",
  rowAbout: "About PennyPlan",
  signOut: "Sign out",

  appearanceTitle: "Appearance",
  themeSystem: "System",
  themeLight: "Light",
  themeDark: "Dark",

  profileTitle: "Profile",
  nameLabel: "Your name",
  incomeLabel: "How does money come in?",
  incomeOptions: { DAILY: "Daily", WEEKLY: "Weekly", MONTHLY: "Monthly", IRREGULAR: "It varies" },
  languageLabel: "Language",
  languageEN: "English",
  languagePCM: "Pidgin",
  zoneLabel: "Your time zone",
  zoneHint: "Your days, weeks and budgets follow this.",
  zoneUsePhone: (place) => `Use ${place}, where this phone is`,
  signedInAs: "Signed in as",
  signInNote: "Your email and phone belong to your sign-in, so they are changed there.",

  channelsTitle: "Where your money lives",
  channelsIntro: "Label the places your money sits, so each entry can say where it came from or went. PennyPlan never connects to your bank or reads your balance.",
  channelsEmpty: "Nothing added yet",
  channelsQuickLabel: "Tap to add",
  channelsAddOwn: "Add another",
  channelsAddTitle: "Add a place",
  channelsEditTitle: "Change this place",
  channelNameLabel: "Name",
  channelNameNeeded: "Give it a name, like OPay.",
  channelNameTaken: "You already have one with that name.",
  channelKindLabel: "What kind is it?",
  channelKinds: { BANK: "Bank", WALLET: "Wallet app", CASH: "Cash", AJO: "Ajo", OTHER: "Other" },
  channelOpeningLabel: "Money you had when you started (optional)",
  channelOpeningHint: "You type this yourself. PennyPlan never reads your bank.",
  channelAdded: (name) => `${name} added`,
  channelRemoveTitle: (name) => `Remove ${name}?`,
  channelRemoveBody: "It leaves your list. Entries you already logged keep it.",
  channelRemoved: (name) => `${name} removed`,
  remove: "Remove",
  removing: "Removing…",
  keepIt: "Keep it",

  categoriesTitle: "Categories",
  categoriesIntro: "The built-in ones are always there. Add your own for things only you spend on.",
  categoriesYours: "Yours",
  categoriesBuiltIn: "Built in",
  categoriesNoneOwn: "You have not added any yet.",
  categoryAdd: "Add a category",
  categoryEditTitle: "Change this category",
  categoryNameLabel: "Category name",
  categoryNameNeeded: "Give it a name, like Generator fuel.",
  categoryNameTaken: "You already have one with that name.",
  categoryKindLabel: "What is it for?",
  categoryKinds: { EXPENSE: "Spending", INCOME: "Money in" },
  categoryUnderLabel: "Goes under (optional)",
  categoryUnderNone: "Nothing, it stands alone",
  categoryAdded: (name) => `${name} added`,
  categoryRenamed: "Name changed",
  categoryRemoveTitle: (name) => `Remove ${name}?`,
  categoryRemoveBody: "Entries you already logged keep it. It just stops showing when you add new ones.",
  categoryRemoved: (name) => `${name} removed`,

  notifTitle: "Reminders and alerts",
  notifIntro: "Choose what we remind you about, and when to leave you alone.",
  notifNote: "For now these reach you by email.",
  notifTypes: {
    DAILY_REMINDER: { name: "Daily reminder", hint: "A nudge to log, only if you have not logged today." },
    OVERSPENDING_ALERT: { name: "Budget alert", hint: "When a budget is nearly or fully used." },
    WEEKLY_DIGEST: { name: "Weekly summary", hint: "One short look back at your week." },
  },
  notifEmail: "Send to my email",
  notifEmailNeeded: "There is no email on your sign-in yet, so these cannot be sent.",
  quietTitle: "Quiet hours",
  quietHint: "Nothing is sent to you in this window.",
  quietSwitch: "Keep quiet at night",
  quietFrom: "From",
  quietUntil: "Until",
  quietSave: "Save quiet hours",
  quietSaved: "Quiet hours saved",
  quietBad: "Pick two different times.",

  privacyTitle: "Privacy and your data",
  choicesTitle: "Your choices",
  aiLabel: "Let Penny use AI",
  aiHint: "For voice notes and questions. Names and numbers are removed first, and your entries are never sent.",
  marketingLabel: "News and tips from PennyPlan",
  marketingHint: "Now and then. Switch it off any time.",
  agreedTerms: (when) => `You agreed to the terms on ${when}`,
  agreedPrivacy: (when) => `You read the privacy notice on ${when}`,
  notAgreedYet: "Not answered yet",
  yourDataTitle: "Your data",
  downloadEntries: "Download my entries",
  downloadEntriesHint: "A spreadsheet you can open in Excel or Sheets.",
  downloadAll: "Download everything",
  downloadAllHint: "Everything we hold about you, in one file.",
  downloadReady: "Your file is ready",
  deleteTitle: "Delete my account",
  deleteHint: "Removes you and everything you logged. This cannot be undone.",
  deleteDialogTitle: "Delete your account?",
  deleteDialogBody: "Everything you logged will be removed for good, and you will be signed out.",
  deleteWaiting: (n) => `${n} ${n === 1 ? "entry has" : "entries have"} not been sent yet and will be removed too.`,
  deleteTypeLabel: (phrase) => `Type ${phrase} to confirm`,
  deleteButton: "Delete everything",
  deleteBusy: "Deleting…",
  deleteKeep: "Keep my account",
  deleteDone: "Your data is gone",

  phoneTitle: "On this phone",
  phoneIntro: "Entries are saved here first, so you can log with no signal.",
  phoneOnline: "Connected",
  phoneOffline: "No signal right now",
  sendNow: "Send now",
  sendingNow: "Sending…",
  sentNow: "Everything is sent",
  installTitle: "Install PennyPlan",
  installHint: "Open it from your home screen, like any app.",
  installButton: "Install",
  installedLine: "Installed on this phone",
  installIOS: "On iPhone: tap Share, then Add to Home Screen.",

  aboutTitle: "About PennyPlan",
  aboutBody: "PennyPlan is a diary for your money. It records and explains your spending. It never holds, moves, saves or lends your money.",
};

const PCM: SettingsCopy = {
  ...EN,
  subtitle: "Make PennyPlan work the way you want am.",
  rowChannelsHint: (n) => (n === 0 ? "Add the banks, wallets and cash wey you dey use" : `${n} don add`),
  settingSaved: "E don save",
  channelsEmpty: "You never add anything",
  categoriesNoneOwn: "You never add any one yet.",
  sendNow: "Send am now",
  sentNow: "Everything don go",
  quietSwitch: "Make e quiet for night",
  deleteDone: "Your data don go",
};

export const settingsCopy = (lang: Lang): SettingsCopy => (lang === "PCM" ? PCM : EN);
