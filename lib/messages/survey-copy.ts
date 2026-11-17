/**
 * The "Help shape PennyPlan" survey: every word on it, so nothing is written inline on the screens.
 * English only for now (the Pidgin version waits for a native speaker, like the other newer screens).
 * The option ids are the ones the API accepts (`survey.ts` in the API repo); change one on both sides or not at all.
 */

export interface Choice {
  id: string;
  label: string;
  /** a few words under the label */
  hint?: string;
  /** what Penny says once this is picked */
  react?: string;
}

interface Base {
  id: "logHow" | "ease" | "features" | "whatsapp" | "seeMoney" | "wish" | "disappointed";
  title: string;
  /** the short name beside the steps on a wide screen */
  step: string;
}
export interface SingleQuestion extends Base {
  kind: "single";
  help?: string;
  choices: Choice[];
  /** the dashed "none of these" button under the choices, when there is one */
  none?: Choice;
}
export interface ScaleQuestion extends Base {
  kind: "scale";
  low: string;
  high: string;
  /** one face for each score, 1 to 5 */
  faces: { value: 1 | 2 | 3 | 4 | 5; label: string; react: string }[];
}
export interface MultiQuestion extends Base {
  kind: "multi";
  help: string;
  choices: Choice[];
  /** what Penny says before anything is ticked, with one to a few ticked, and with plenty ticked */
  react: { none: string; some: string; many: string };
}
export interface TextQuestion extends Base {
  kind: "text";
  help: string;
  label: string;
  placeholder: string;
  sparks: string[];
  /** the line when this browser has no microphone button */
  helpNoMic: string;
}
export type Question = SingleQuestion | ScaleQuestion | MultiQuestion | TextQuestion;

export const WHATSAPP_ISSUE_CHOICES: Choice[] = [
  { id: "amount", label: "Wrong amount" },
  { id: "category", label: "Wrong category" },
  { id: "joined", label: "Joined my items into one" },
  { id: "debt_as_spend", label: "Saved a debt as a spend" },
  { id: "slow", label: "Slow or no reply" },
];

export const surveyQuestions: Question[] = [
  {
    id: "logHow",
    kind: "single",
    step: "How you log",
    title: "How do you mostly log your spending?",
    help: "Tap one. We'll move on by ourselves.",
    choices: [
      { id: "whatsapp_text", label: "WhatsApp text", hint: '"bread 1500"', react: "Typing is fast, I like it." },
      { id: "voice_note", label: "Voice note", hint: "Just talk", react: "Talking beats typing." },
      { id: "receipt_alert", label: "Receipt or alert", hint: "Snap or forward", react: "Lazy in the best way." },
      { id: "in_app", label: "In the app", hint: "Tap the + button", react: "The classic. Works every time." },
    ],
    none: { id: "not_yet", label: "I haven't logged anything yet", react: "No wahala. Start with one small spend." },
  },
  {
    id: "ease",
    kind: "scale",
    step: "How easy it is",
    title: "How easy is it to log a spend?",
    low: "Very hard",
    high: "Very easy",
    faces: [
      { value: 1, label: "Very hard", react: "Sorry about that. What got in the way?" },
      { value: 2, label: "Hard", react: "Thank you for saying so. We'll fix it." },
      { value: 3, label: "Okay", react: "Okay is not enough. We can do better." },
      { value: 4, label: "Easy", react: "Nice. What would make it a 5?" },
      { value: 5, label: "Very easy", react: "That's what we wanted to hear." },
    ],
  },
  {
    id: "features",
    kind: "multi",
    step: "Features you use",
    title: "Which ones do you use most?",
    help: "Pick as many as you like.",
    react: { none: "Tap the ones you use. No wrong answers.", some: "Good picks.", many: "You use plenty. Love it." },
    choices: [
      { id: "budgets", label: "Budgets" },
      { id: "safe_to_spend", label: "Safe to spend today" },
      { id: "whatsapp", label: "WhatsApp logging" },
      { id: "voice_notes", label: "Voice notes" },
      { id: "receipts", label: "Receipts and alerts" },
      { id: "debts", label: "Debts" },
      { id: "ask_penny", label: "Ask Penny" },
      { id: "insights", label: "Insights" },
      { id: "wrap", label: "Monthly Wrap" },
      { id: "undo", label: "Undo" },
    ],
  },
  {
    id: "whatsapp",
    kind: "single",
    step: "Penny on WhatsApp",
    title: "How has Penny on WhatsApp worked for you?",
    choices: [
      { id: "great", label: "Works great", hint: "It gets me most times", react: "Glad it's keeping up with you." },
      { id: "misunderstands", label: "Sometimes misunderstands me", hint: "Gets some things wrong" },
      { id: "not_tried", label: "Haven't tried it yet", hint: "Show me how later", react: "It takes one message to start." },
    ],
  },
  {
    id: "seeMoney",
    kind: "single",
    step: "Seeing your money",
    title: "Has PennyPlan helped you see where your money goes?",
    choices: [
      { id: "a_lot", label: "Yes, a lot", hint: "I can see my leaks now", react: "That's the whole point. Happy to hear." },
      { id: "a_little", label: "A little", hint: "Some things are clearer", react: "A little today, a lot by next month." },
      { id: "not_yet", label: "Not yet", hint: "Still early for me", react: "Fair. Tell us what would help." },
    ],
  },
  {
    id: "wish",
    kind: "text",
    step: "One wish",
    title: "If you could add one thing to PennyPlan, what would it be?",
    help: "Type it, or tap the mic and say it.",
    helpNoMic: "Type it, or pick a spark below.",
    label: "Your idea",
    placeholder: "I wish PennyPlan could...",
    sparks: ["Savings goals", "Bill reminders", "Share a budget with family", "Ajo records"],
  },
  {
    id: "disappointed",
    kind: "single",
    step: "If PennyPlan was gone",
    title: "How would you feel if you could no longer use PennyPlan?",
    choices: [
      { id: "very", label: "Very disappointed", hint: "I'd really miss it" },
      { id: "somewhat", label: "Somewhat disappointed", hint: "I'd notice it's gone" },
      { id: "not", label: "Not disappointed", hint: "It's not for me yet" },
    ],
  },
];

export const surveyCopy = {
  pageTitle: "Help shape PennyPlan",
  // the opening screen
  introBubble: "Got a minute?",
  introTitle: "Help shape PennyPlan",
  introBody: "You're one of our first users. Tell us what's working and what's not, and we'll build what you need next.",
  introTime: "About 2 minutes",
  introCount: (n: number) => `${n} quick taps`,
  introSkip: "Skip any question",
  introStart: "Let's go",
  introLater: "Maybe later",
  introPrivacy: "Your answers go only to the PennyPlan team.",
  close: "Close",
  // moving through it
  back: "Back",
  skip: "Skip",
  lastOne: "Last one",
  next: "Next",
  continue: (n: number) => (n > 0 ? `Continue (${n})` : "Continue"),
  finish: "Finish",
  saveAndExit: "Save and exit",
  questionOf: (n: number, total: number) => `Question ${n} of ${total}`,
  sideTitle: "Help shape PennyPlan",
  sideSub: "About 2 minutes · skip any",
  scaleHint: "Pick a face.",
  pickOne: "Pick one. Click, or press a number key.",
  pickAny: "Pick as many as you like. Press a number key to tick one.",
  whatHappened: "Sorry about that. What happened?",
  tellMore: "Tell us more (optional)",
  tellMorePlaceholder: "e.g. I said 'owe Tunde 5k' and it saved a spend",
  sparkLabel: "Need a spark? Tap one:",
  // tap to talk: the browser turns the voice into words in the box
  micIdle: "Tap to talk",
  micListening: "Listening... tap to stop",
  micBlocked: "The microphone is blocked. Allow it in your browser settings, or just type.",
  micNothing: "We didn't catch that. Tap and try again.",
  micOffline: "Talking needs a connection. You can type instead.",
  micOther: "The microphone isn't working right now. You can type instead.",
  micNote: "Your phone turns your voice into words. PennyPlan only gets the words, never a recording.",
  closingNote: "Honest answers help us most. Nothing you say here changes your account.",
  // a save that did not reach us
  notSent: "We couldn't send your answers yet. They are kept on this phone. Try again when you have signal.",
  tryAgain: "Try again",
  // the end
  thanksTitle: "Thank you. You just shaped PennyPlan.",
  thanksBody: "We read every answer. When we build something you asked for, you'll see it first in \"What's new\".",
  nextTitle: "What happens next",
  nextSteps: ["We group answers every week.", "The most asked-for things go to the top of our list.", 'You get a "You asked, we built" note when it ships.'],
  founderTitle: "Want to say more?",
  founderBody: "Chat with the founder directly. Only if you want to. We won't message you first.",
  founderButton: "Chat on WhatsApp",
  founderMessage: "Hi, I just answered the PennyPlan survey and I'd like to say more.",
  home: "Back to Home",
  // people with no account: the last step before the end, and what they are invited to do next
  contactStep: "Your details",
  contactLabel: "Last step",
  contactTitle: "Where can we thank you?",
  contactHelp: "Optional. We'll only use it to follow up on your answers and tell you when something you asked for ships. Never sold or shared.",
  nameLabel: "Your name",
  namePlaceholder: "First name is fine",
  emailLabel: "Your email",
  emailPlaceholder: "you@example.com",
  emailLook: "That email doesn't look complete. Check it, or skip this step.",
  guestSkip: "Skip",
  guestFinish: "Finish",
  guestCtaTitle: "Want to log your first expense?",
  guestCtaBody: "Create your free PennyPlan account. It takes a minute, and you can log your first spend straight away.",
  guestCtaButton: "Log my first expense",
  guestBack: "Maybe later",
  guestHome: "Back to PennyPlan",
  // the card on Home
  cardTitle: "Help shape PennyPlan",
  cardBody: "A 2-minute survey. Want to talk to the founder? Tap to message me.",
  cardStart: "Start the survey",
  cardContinue: "Carry on",
  cardLater: "Not now",
  cardFounder: "Message the founder",
  // a message from Penny on WhatsApp is written on the API side
} as const;
