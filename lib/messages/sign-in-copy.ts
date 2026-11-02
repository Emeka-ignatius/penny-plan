/**
 * Everything the sign-in page says. One place, so the wording stays plain and kind and sign-in-copy.test.ts can check it.
 * English only for now: nobody has chosen a language before they sign in. Add Pidgin with a native speaker's review.
 */
export const signInCopy = {
  headline: "Let's find out where your money goes.",
  lead: "Sign in with Google, your fingerprint or an email link. No password to remember.",
  // for someone with no fingerprint or face sign-in saved on this phone yet: it can only be added once they are in
  leadNoPasskey: "Sign in with Google or an email link. No password to remember. Once you're in, you can add your fingerprint or face for next time.",
  google: "Continue with Google",
  passkey: "Use fingerprint or face",
  or: "or",
  emailLabel: "Your email",
  emailPlaceholder: "ada@example.com",
  sendLink: "Email me a sign-in link",
  sending: "Sending…",
  trust: "We never hold or move your money.",
  agreeLead: "By continuing, you agree to our",
  terms: "Terms",
  agreeAnd: "and",
  privacy: "Privacy Policy",
  emailNote: "We will email you a short reminder and a weekly summary. You can stop them any time.",
  // The picture at the top of the page: examples of what PennyPlan shows, not real figures.
  previewSpends: [
    { label: "Bus fare · Cash", amount: "₦300" },
    { label: "Airtime · GTBank", amount: "₦500" },
  ],
  previewSafeLabel: "Safe to spend today",
  previewSafeAmount: "₦3,200",

  sentTitle: "Check your email",
  sentBody: (email: string) => `We sent a sign-in link to ${email}. Tap it on this phone and you're in. It works for 10 minutes.`,
  sentTip: "Nothing there? Look in spam, or send it again.",
  sendAgain: "Send it again",
  sendAgainIn: (seconds: number) => `Send it again in ${seconds}s`,
  useAnotherEmail: "Use a different email",

  confirmTitle: "Almost there",
  confirmBody: "Tap the button to finish signing in on this phone.",
  confirmButton: "Continue to PennyPlan",
  confirmOpening: "Signing you in…",
  confirmIncomplete: "This link is incomplete. Ask for a new one and we'll email it again.",
  confirmNewLink: "Get a new link",

  needEmail: "Add your email, like ada@example.com",
  linkNotSent: "We couldn't send that just now. Check your connection and try again.",
  linkTooMany: "That's a few tries in a row. Wait a minute, then try again.",
  googleNotOpened: "Google sign-in didn't open. Try again, or use the email link.",
  passkeyNone: "This phone has no saved fingerprint or face sign-in yet. Use Google or the email link first, then add it.",
  passkeyStopped: "Nothing was changed. You can try again whenever you like.",
  linkExpired: "That link has stopped working. Ask for a new one below.",
  back: "Back to home",
};

export type SignInCopy = typeof signInCopy;
