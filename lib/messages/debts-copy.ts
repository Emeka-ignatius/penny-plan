/**
 * Everything the debt screens say (docs/v2/SPEC_DEBTS.md, section 13). One place, so the wording stays kind and plain and
 * debts-copy.test.ts can check it. English is the source; the other languages come through the language system, and the words
 * the owner agreed for "debt" are enforced there (lib/i18n/glossary.json).
 *
 * The rule for every line: talk about clearing and progress, never about being "in debt". Say "₦340,000 left", not an alarm.
 */
export const debtsCopy = {
  // The feature and its places
  title: "My Debts",
  sectionTitle: "Clear my debts",
  subtitle: "Keep track of who you owe and how much is left.",
  recordOnly: "PennyPlan only keeps the record. Money stays between you and them.",
  emptyHint: "Owe someone? Track it here.",
  emptyTitle: "Nothing here yet",
  emptyBody: "Add someone you owe, then record each payment as you make it. PennyPlan shows how much is left.",
  add: "Add debt",

  // The "new feature" announcement shown once on Home. Each step says only what the app does today.
  announceBadge: "New",
  announceTitle: "Clear my debts",
  announceIntro: "Track who you owe, record every payment, and watch what's left go down.",
  announceStep1: "Add who you owe.",
  announceStep1Body: "One line per person, with a due date if you like.",
  announceStep2: "Pay, then record it.",
  announceStep2Body: "Tap a debt and log each payment as you make it.",
  announceStep3: "See paid vs left.",
  announceStep3Body: "A bar fills as each debt is cleared.",
  announcePrivate: "Only you can see it. We never pay or contact anyone for you.",
  announceCta: "Add my first debt",
  announceLater: "Maybe later",
  announceClose: "Close",
  open: "Open My Debts",

  // The summary card
  owed: "Owed",
  paid: "Paid",
  left: "Left",
  peopleCount: (n: number) => `${n} ${n === 1 ? "person" : "people"}`,
  clearedThisWeek: (n: number) => `${n} cleared this week`,
  plannedLine: (planned: string, paid: string) => `Planned this month: ${planned} · Paid ${paid}`,
  summaryAria: (owed: string, paid: string, left: string) => `Owed ${owed}, paid ${paid}, left ${left}`,

  // The list
  openTitle: "Still to clear",
  clearedTitle: "Cleared",
  forgivenTitle: "Forgiven",
  rowLeft: (left: string, total: string) => `${left} left of ${total}`,
  ofTotal: (total: string) => `left of ${total}`,
  rowAria: (name: string, left: string, total: string) => `${name}: ${left} left of ${total}. Open the history`,
  progressLabel: (percent: number) => `${percent}% paid`,
  pay: "Pay",
  payAria: (name: string) => `Pay ${name}`,
  payAll: (amount: string) => `Pay all ${amount}`,
  dueToday: "Due today",
  dueTomorrow: "Due tomorrow",
  dueIn: (days: number) => `Due in ${days} ${days === 1 ? "day" : "days"}`,
  dueOn: (date: string) => `Due ${date}`,
  duePast: (date: string) => `Was due ${date}`,
  overpaidNote: (amount: string) => `${amount} more than owed`,
  clearedOn: (date: string) => `Cleared ${date}`,

  // Adding a debt
  addTitle: "Add a debt",
  who: "Who do you owe?",
  whoPlaceholder: "A name, like Tunde",
  howMuch: "How much?",
  dueDate: "When should it be cleared? (optional)",
  clearDate: "No date",
  noteLabel: "Note (optional)",
  borrowNotIncome: "This does not change what you spent.",
  saveDebt: "Save debt",
  // Several people at once: each person is their own debt, with their own amount
  whoElse: "Who else do you owe?",
  addPerson: "Add another person",
  removePerson: (n: number) => `Remove person ${n}`,
  manyHint: "Each person is kept as their own debt, so you can pay them back one by one.",
  saveDebts: (n: number) => `Save ${n} debts`,
  debtsSaved: (n: number) => `${n} debts saved on your phone`,
  someSaved: (saved: number, total: number) => `${saved} of ${total} saved. Check the rest and save again.`,
  nameTwice: "This name is already in the list. Use one row for each person.",
  nameAlreadyOpen: (name: string) => `You already owe ${name}. Add to that debt from its page, or change the name.`,
  debtSaved: "Debt saved on your phone",
  exists: (name: string) => `You already owe ${name}. Add to it?`,
  existsAdd: "Add to it",
  existsSeparate: "Keep separate",

  // Recording a payment
  payTitle: (name: string) => `Pay ${name}`,
  payHint: (left: string) => `${left} left`,
  savePayment: "Record payment",
  paymentSaved: (name: string, left: string) => `Paid ${name}. ${left} left.`,
  paymentSavedCleared: (name: string) => `Paid ${name}. All cleared.`,
  overpay: (left: string) => `Only ${left} left. Record ${left}?`,
  overpayRecordLeft: (left: string) => `Record ${left}`,
  overpayRecordAll: (amount: string) => `Record ${amount} anyway`,
  payingBackChip: "Paying back a debt?",
  pickDebt: "Which debt?",

  // Ask Penny: "how much am I owing?"
  askDebtNone: "You have no open debts.",
  askDebtOne: (name: string, left: string) => `You owe ${name} ${left}.`,
  askDebtPart: (name: string, left: string, total: string) => `You owe ${name} ${left} more, out of ${total}.`,
  askDebtMany: (left: string, people: number, list: string) => `You owe ${left} in all, across ${people} people: ${list}.`,
  askDebtManyMore: (left: string, people: number, list: string, more: number) => `You owe ${left} in all, across ${people} people: ${list} and ${more} more.`,
  askDebtLink: "See my debts",

  // Offered under the Add sheet when typed words sound like a debt ("paid Tunde 20k", "I owe Ada 50k")
  offerPay: (name: string, amount: string) => `Paying back ${name}? Record ${amount} as a payment.`,
  offerPayCta: "Record as payment",
  offerPick: (amount: string) => `Paying back a debt? Record ${amount} as a payment.`,
  offerPickCta: "Choose the debt",
  offerNew: (name: string, amount: string) => `Did you borrow ${amount} from ${name}? Borrowing is not spending, so add it as a debt.`,
  offerNewCta: "Add as a debt",
  offerNewMany: (people: number) => `Did you borrow from ${people} people? Borrowing is not spending, so add each as a debt.`,
  offerNewManyCta: "Add these debts",
  offerExists: (name: string, left: string) => `You already owe ${name} ${left}. If you borrowed more, add it to that debt.`,
  offerExistsCta: "Add to that debt",
  offerNotDebt: "No, log it as spending",

  // One debt: its history and what can be changed
  historyTitle: "History",
  noPayments: "No payments yet.",
  historyStart: (amount: string) => `Started at ${amount}`,
  historyPaid: (amount: string, date: string) => `Paid ${amount} · ${date}`,
  historyBorrowed: (amount: string, date: string) => `Borrowed ${amount} more · ${date}`,
  openPayment: "Open payment",
  edit: "Edit",
  editTitle: "Change debt",
  borrowedMore: "Borrowed more",
  moreTitle: (name: string) => `More from ${name}`,
  moreSaved: (amount: string) => `${amount} added`,
  undoMore: "Take that back",
  forgive: "Mark as forgiven",
  forgiveTitle: "Close this debt?",
  forgiveBody: (left: string) => `${left} will be marked as forgiven, not paid.`,
  forgiveYes: "Close it",
  forgiven: "Closed as forgiven.",
  reopen: "Reopen",
  reopened: "Debt reopened.",
  deleteDebt: "Delete debt",
  deleteTitle: "Keep the payments in your spending?",
  deleteBody: "Your payments stay in Activity as ordinary spending. Only the link to this debt goes.",
  deleteKeep: "Keep them",
  deleteRemove: "Delete them too",
  deleted: "Debt deleted.",
  back: "Back",

  // Moments
  cleared: (name: string, amount: string) => `${name}: cleared. ${amount} paid back.`,
  allCleared: "Every debt cleared. Well done.",
  momentDone: "Thank you",

  // Other screens
  homeLine: (left: string) => `Debts: ${left} left`,
  homeToday: (amount: string) => `${amount} of today went to debts.`,
  partOfDebt: "Part of a debt payment. Open the debt to change it.",
  openDebt: "Open the debt",

  // When something cannot be saved: what happened, then what to do
  problems: {
    name: "Write who you owe, 2 to 40 letters.",
    tooMany: "You can keep up to 200 debts. Clear or delete one to add another.",
    tooBig: "That is more than PennyPlan can keep for one debt.",
    gone: "That debt is not on your phone any more.",
    date: "Pick a real day, like the 1st of December.",
  },
};

export type DebtsCopy = typeof debtsCopy;
