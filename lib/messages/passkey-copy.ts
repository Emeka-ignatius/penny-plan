/** What the "sign in faster next time" card says. One place, so the wording stays plain and passkey-copy.test.ts can check it. */
export const passkeyCopy = {
  title: "Sign in faster next time",
  body: "Use your fingerprint or face instead of waiting for an email. It stays on this phone.",
  setUp: "Set it up",
  settingUp: "Setting up…",
  notNow: "Not now",
  doneTitle: "All set",
  doneBody: "Next time, tap \"Use fingerprint or face\" on the sign-in page.",
  stopped: "Nothing was changed. You can try again whenever you like.",
  couldNotSave: "We couldn't save that just now. Check your connection and try again.",
  deviceName: "This phone",

  // Settings > Fingerprint or face sign-in
  rowTitle: "Fingerprint or face sign-in",
  rowHint: "Sign in without waiting for an email",
  manageIntro: "Sign in with your fingerprint or face instead of waiting for an email. It stays on the device you save it on.",
  otherWays: "Google and the email link keep working either way.",
  unsupported: "This phone can't use fingerprint or face sign-in. Google and the email link still work.",
  emptyTitle: "Nothing saved yet",
  emptyBody: "Save this phone, and next time you can sign in with one touch.",
  addThisPhone: "Save this phone",
  working: "Setting up…",
  defaultName: "Fingerprint or face",
  addedOn: (date: string) => `Added ${date}`,
  worksElsewhere: "Also works on your other devices",
  remove: "Remove",
  removeAsk: "Remove this sign-in?",
  removeYes: "Yes, remove it",
  removeKeep: "Keep it",
  removed: "Removed. You can save this phone again anytime.",
  added: "Saved. Next time, tap \"Use fingerprint or face\" on the sign-in page.",
  alreadySaved: "This phone is already saved.",
};

export type PasskeyCopy = typeof passkeyCopy;
