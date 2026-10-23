/**
 * The "Check it works" card on the notifications screen: what it says while sending and what each result means, in plain
 * words with the next step. One place, so the wording stays kind and notify-test-copy.test.ts can check it. English for now.
 */
export const notifyTestCopy = {
  title: "Check it works",
  hint: "Sends a test to your phone and your email right now, so you don't have to wait for the evening reminder.",
  send: "Send me a test now",
  sending: "Sending…",
  when: "Real reminders come in the evening, around the time you usually log, and only on days you haven't logged yet.",

  // this copy of the app has no push key built in (a setup problem on our side, not something the person did)
  pushNotConfigured: "Notifications are not switched on for this copy of PennyPlan yet.",

  push: {
    sent: "Phone: sent. It should show up in a moment.",
    no_phone: "Phone: this phone isn't switched on yet. Turn on notifications above first.",
    not_set_up: "Phone: notifications are not switched on at our end yet.",
    gone: "Phone: your phone has forgotten PennyPlan. Turn notifications off and on again above.",
    failed: "Phone: we couldn't reach your phone just now. Try again in a minute.",
  },
  email: {
    sent: (address: string | null) => (address ? `Email: sent to ${address}. Look in your inbox, and in spam too.` : "Email: sent. Look in your inbox, and in spam too."),
    no_email: "Email: your sign-in has no email address, so there is nowhere to send it.",
    not_set_up: "Email: email is not switched on at our end yet.",
    failed: "Email: we couldn't send it just now. Try again in a minute.",
  },
};
