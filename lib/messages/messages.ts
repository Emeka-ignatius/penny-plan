/**
 * Every problem message a person can see comes from here, and nowhere else. The rules (see CLAUDE.md, "Experience"):
 *
 *  1. Say what happened in everyday words, then what to do next. Never just "error".
 *  2. Never blame. "We couldn't read that amount", not "invalid input".
 *  3. Never show anything technical: no codes, status numbers, ids, "kobo", "token", "null", "API".
 *  4. Reassure when it is true. A saved-on-the-phone entry is SAFE, and the message says so.
 *  5. Short. A person on a busy street reads one line.
 *
 * messages.test.ts enforces 1-5 for every string below, in every language.
 */
export type Lang = "EN" | "PCM";

/** What the screen should offer next: a sign-in button, a retry button, or just let the person fix the field. */
export type NextStep = "sign-in" | "retry" | "fix" | "allow" | "none";

export interface FriendlyMessage {
  title: string;
  body: string;
  next: NextStep;
  /** how loudly to show it: info is calm, warn is noticed, problem needs attention */
  tone: "info" | "warn" | "problem";
}

/** The shape every failure is reduced to before we pick words: an API error, a proxy error or a lost connection. */
export interface ErrorLike {
  code?: string;
  message?: string;
  details?: unknown;
  /** true when the request never reached the server (no signal, server asleep) */
  offline?: boolean;
}

type Catalogue = Record<string, FriendlyMessage>;

const EN: Catalogue = {
  offline: {
    title: "No connection right now",
    body: "Your entries are saved on this phone and will send as soon as you're back online.",
    next: "none",
    tone: "info",
  },
  signIn: {
    title: "Please sign in",
    body: "Your entries are saved on this phone. Sign in to send them.",
    next: "sign-in",
    tone: "warn",
  },
  verifyEmail: {
    title: "One more step",
    body: "We sent you a link to confirm your email. Tap it, then come back and sign in.",
    next: "sign-in",
    tone: "info",
  },
  aiConsent: { title: "Allow voice and Penny first", body: "We send your recording to a speech service to turn it into text. Tap Allow. You can change this in settings.", next: "allow", tone: "info" },
  aiQuota: { title: "That's enough for today", body: "You've used today's voice and Penny questions. Typing still works, and it starts again tomorrow.", next: "none", tone: "info" },
  aiOff: { title: "Not switched on yet", body: "Voice and Penny's answers aren't ready yet. Typing works as always.", next: "none", tone: "info" },
  aiBusy: { title: "Penny is busy", body: "We couldn't reach the helper just now. Please try again in a moment. Your entries are safe.", next: "retry", tone: "info" },
  heardNothing: { title: "We didn't hear anything", body: "Try again, a little closer to the phone.", next: "retry", tone: "info" },
  micBlocked: { title: "The microphone is blocked", body: "Allow the microphone for PennyPlan in your browser settings, or type instead.", next: "none", tone: "info" },
  micUnsupported: { title: "Voice isn't available here", body: "This browser can't record. You can type or paste instead.", next: "none", tone: "info" },
  receiptUnreadable: { title: "We couldn't read that receipt", body: "Try again in good light with the total in view, or type it instead.", next: "retry", tone: "info" },
  receiptDuplicate: { title: "You already logged this receipt", body: "It is in your Activity.", next: "none", tone: "info" },
  receiptPdfPicture: { title: "We can't read the words in that PDF", body: "It is a picture of a page. Take a photo or a screenshot of it instead.", next: "fix", tone: "info" },
  photoNotAPhoto: { title: "That isn't a photo we can read", body: "Take a photo of the receipt, or choose one from your phone.", next: "fix", tone: "info" },
  photoTooBig: { title: "That photo is too big", body: "Try taking it from a little further back, or choose a smaller one.", next: "retry", tone: "info" },
  micTooShort: { title: "That was very short", body: "Try again, and speak a little longer before you stop.", next: "retry", tone: "info" },
  serverTrouble: {
    title: "We're having trouble",
    body: "We hit a problem on our side. Your entries are safe. Please try again in a moment.",
    next: "retry",
    tone: "warn",
  },
  notFound: {
    title: "We couldn't find that",
    body: "It may have been removed. Please go back and try again.",
    next: "none",
    tone: "info",
  },
  duplicate: {
    title: "You already have that",
    body: "Please use a different name, or change the one you have.",
    next: "fix",
    tone: "info",
  },
  tooMuch: {
    title: "That's too much to send at once",
    body: "Please try again with fewer items.",
    next: "retry",
    tone: "warn",
  },
  generic: {
    title: "That didn't work",
    body: "Please try again. If it keeps happening, your entries are safe on this phone.",
    next: "retry",
    tone: "warn",
  },
  checkDetails: {
    title: "Let's check that",
    body: "Some details need a second look. Please check what you entered.",
    next: "fix",
    tone: "info",
  },
  // ---- specific things a person can correct, matched from the API's validation details
  amountDecimals: {
    title: "Check the amount",
    body: "Type the amount in naira, for example 1500 or 1.5k.",
    next: "fix",
    tone: "info",
  },
  amountZero: {
    title: "Check the amount",
    body: "The amount should be more than ₦0.",
    next: "fix",
    tone: "info",
  },
  amountTooBig: {
    title: "That amount looks too large",
    body: "Please check it. The most we can save in one entry is ₦20,000,000.",
    next: "fix",
    tone: "info",
  },
  dateFuture: {
    title: "That date hasn't come yet",
    body: "Please pick today or an earlier day.",
    next: "fix",
    tone: "info",
  },
  dateUnreadable: {
    title: "Check the date",
    body: "We couldn't read that date. Please pick it again.",
    next: "fix",
    tone: "info",
  },
  categoryUnknown: {
    title: "Pick a category",
    body: "That category isn't available. Please choose another one.",
    next: "fix",
    tone: "info",
  },
  categoryWrongKind: {
    title: "That category is for the other kind",
    body: "Pick a category for spending, or switch this entry to money received.",
    next: "fix",
    tone: "info",
  },
  accountUnknown: {
    title: "Pick an account",
    body: "That account isn't available. Please choose another one.",
    next: "fix",
    tone: "info",
  },
  textEmpty: {
    title: "Type what you spent",
    body: 'Write it the way you would say it, like "bus 300" or "gave mum 5k".',
    next: "fix",
    tone: "info",
  },
  textTooLong: {
    title: "That's a bit long",
    body: "Please keep it short, like \"rice 4500\".",
    next: "fix",
    tone: "info",
  },
  nameEmpty: {
    title: "Add a name",
    body: "Please give it a name so you can find it later.",
    next: "fix",
    tone: "info",
  },
  timezoneUnknown: {
    title: "Check the time zone",
    body: "We couldn't recognise that time zone. Please pick one from the list.",
    next: "fix",
    tone: "info",
  },
  quietSame: {
    title: "Check the quiet hours",
    body: "The start and end times must be different.",
    next: "fix",
    tone: "info",
  },
  whatsappConsent: {
    title: "Turn on WhatsApp messages first",
    body: "Please agree to WhatsApp messages in your privacy settings, then choose WhatsApp again.",
    next: "fix",
    tone: "info",
  },
  emailMissing: {
    title: "No email on your account",
    body: "Add an email address to your account first, then choose email again.",
    next: "fix",
    tone: "info",
  },
  pushRefused: {
    title: "We couldn't turn on notifications",
    body: "Your browser didn't give us permission. You can allow notifications in its settings and try again.",
    next: "retry",
    tone: "info",
  },
  deleteConfirm: {
    title: "Type it exactly",
    body: "To delete your account, type DELETE MY ACCOUNT exactly as shown, in capital letters.",
    next: "fix",
    tone: "info",
  },
  budgetDuplicate: {
    title: "You already have this budget",
    body: "Change its amount instead of adding a new one.",
    next: "fix",
    tone: "info",
  },
};

/** Pidgin. Kept simple and warm. TO BE REVIEWED by native speakers before launch (see the docs). */
const PCM: Catalogue = {
  ...EN,
  offline: { ...EN.offline, title: "No network for now", body: "Your entries don save for this phone. Dem go enter as soon as network come back." },
  signIn: { ...EN.signIn, title: "Abeg sign in", body: "Your entries don save for this phone. Sign in make dem enter." },
  verifyEmail: { ...EN.verifyEmail, title: "One more thing", body: "We send link give your email. Tap am, then come back sign in." },
  serverTrouble: { ...EN.serverTrouble, title: "Wahala dey our side", body: "Your entries safe. Abeg try again small time." },
  notFound: { ...EN.notFound, title: "We no see am", body: "Dem fit don remove am. Abeg go back try again." },
  generic: { ...EN.generic, title: "Something no go well", body: "Abeg try again. Your entries safe for this phone." },
  checkDetails: { ...EN.checkDetails, title: "Make we check am", body: "Abeg check wetin you write again." },
  amountDecimals: { ...EN.amountDecimals, title: "Check the amount", body: "Write the amount in naira, like 1500 or 1.5k." },
  amountZero: { ...EN.amountZero, title: "Check the amount", body: "The amount must pass ₦0." },
  dateFuture: { ...EN.dateFuture, title: "That day never reach", body: "Pick today or one day wey don pass." },
  textEmpty: { ...EN.textEmpty, title: "Write wetin you spend", body: 'Write am as you go talk am, like "bus 300" or "gave mum 5k".' },
};

const CATALOGUES: Record<Lang, Catalogue> = { EN, PCM };

/** Exposed for tests and for screens that show a fixed message. */
export const messageCatalogue = (lang: Lang) => CATALOGUES[lang];

const pick = (key: string, lang: Lang): FriendlyMessage => CATALOGUES[lang][key] ?? CATALOGUES.EN[key];

/**
 * Specific, correctable problems the API reports in its `details`. The order matters: the first match wins.
 * These patterns match the API's own wording; the API's tests lock that wording in place.
 */
const DETAIL_RULES: [RegExp, string][] = [
  [/whole number of kobo/i, "amountDecimals"],
  [/greater than zero/i, "amountZero"],
  [/amountKobo.*at most|at most .*amountKobo/i, "amountTooBig"],
  [/cannot be in the future/i, "dateFuture"],
  [/ISO 8601|occurredAt/i, "dateUnreadable"],
  [/income category|expense category/i, "categoryWrongKind"],
  [/unknown category|parentId: unknown/i, "categoryUnknown"],
  [/unknown account/i, "accountUnknown"],
  [/text must not be empty/i, "textEmpty"],
  [/text must be at most/i, "textTooLong"],
  [/IANA time zone/i, "timezoneUnknown"],
  [/start and end must be different/i, "quietSame"],
  [/WhatsApp messages \(consent\)|consent\) before choosing WhatsApp/i, "whatsappConsent"],
  [/add an email address/i, "emailMissing"],
  [/confirmation: type exactly/i, "deleteConfirm"],
  [/name.*(min|at least)|String must contain at least 1/i, "nameEmpty"],
];

const detailsAsText = (details: unknown): string[] => (Array.isArray(details) ? details.map(String) : typeof details === "string" ? [details] : []);

/** Turns any failure into words a person understands. Never throws, never returns something technical. */
export function friendlyError(error: ErrorLike | unknown, lang: Lang = "EN"): FriendlyMessage {
  const e = (typeof error === "object" && error !== null ? error : {}) as ErrorLike;

  // The request never reached us: a lost connection is a calm, expected state for this app.
  if (e.offline || error instanceof TypeError) return pick("offline", lang);

  // The AI gateway says exactly what happened in `details.reason`; that is more precise than the status code.
  const reason = typeof e.details === "object" && e.details !== null && !Array.isArray(e.details) ? (e.details as { reason?: unknown }).reason : undefined;
  switch (reason) {
    case "CONSENT_REQUIRED":
      return pick("aiConsent", lang);
    case "QUOTA_REACHED":
      return pick("aiQuota", lang);
    case "AI_NOT_CONFIGURED":
      return pick("aiOff", lang);
    case "AI_UNAVAILABLE":
      return pick("aiBusy", lang);
    case "NOTHING_HEARD":
      return pick("heardNothing", lang);
    case "RECEIPT_UNREADABLE":
      return pick("receiptUnreadable", lang);
    case "RECEIPT_PDF_PICTURE":
      return pick("receiptPdfPicture", lang);
    case "DUPLICATE_RECEIPT":
      return pick("receiptDuplicate", lang);
  }

  switch (e.code) {
    case "SESSION_EXPIRED":
    case "UNAUTHORIZED":
      return pick("signIn", lang);
    case "FORBIDDEN":
      // The API's own sentence about confirming an email is already written for people; recognise it.
      return /verify your email/i.test(e.message ?? "") ? pick("verifyEmail", lang) : pick("generic", lang);
    case "NOT_FOUND":
      return pick("notFound", lang);
    case "CONFLICT":
      return /budget/i.test(e.message ?? "") ? pick("budgetDuplicate", lang) : pick("duplicate", lang);
    case "PAYLOAD_TOO_LARGE":
      return pick("tooMuch", lang);
    case "BAD_REQUEST": {
      for (const text of detailsAsText(e.details)) {
        for (const [pattern, key] of DETAIL_RULES) if (pattern.test(text)) return pick(key, lang);
      }
      return pick("checkDetails", lang);
    }
    case "UPSTREAM_UNAVAILABLE":
    case "SERVICE_UNAVAILABLE":
    case "NOT_CONFIGURED":
    case "INTERNAL_SERVER_ERROR":
    case "BAD_GATEWAY":
    case "GATEWAY_TIMEOUT":
      return pick("serverTrouble", lang);
    default:
      return pick("generic", lang);
  }
}

/** Every message in a language, for the test that checks the tone rules. */
export const allMessages = (lang: Lang): FriendlyMessage[] => Object.values(CATALOGUES[lang]);

/** A catalogue message by its key, for problems the screen itself detects (a blocked microphone) rather than the API. */
export const kindWords = (key: "micBlocked" | "micUnsupported" | "micTooShort" | "aiConsent" | "photoNotAPhoto" | "photoTooBig", lang: Lang = "EN"): FriendlyMessage => pick(key, lang);
