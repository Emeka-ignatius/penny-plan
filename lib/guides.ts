/**
 * The guides: plain answers to things people search for. Each one is true to what PennyPlan does today (it records; it never
 * holds, moves or collects money), says so where it matters, and ends by pointing at the next useful page.
 */
export type GuideBlock =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "steps"; items: { title: string; body: string }[] }
  | { kind: "list"; items: string[] }
  | { kind: "callout"; title: string; text: string };

export interface Guide {
  slug: string;
  title: string;
  /** the search-result headline and description */
  metaTitle: string;
  description: string;
  /** one line under the headline */
  intro: string;
  published: string;
  /** set (YYYY-MM-DD) whenever the guide is meaningfully revised; search engines and AI assistants favour fresh, dated pages */
  updated?: string;
  blocks: GuideBlock[];
  related: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: "track-ajo-esusu",
    title: "How to track your ajo or esusu contributions",
    metaTitle: "How to track ajo or esusu contributions, step by step",
    description: "A simple way to keep track of what you have paid into ajo or esusu, when your turn to collect comes, and what you have received, so nothing gets lost in a notebook.",
    intro: "Ajo, esusu and thrift work because everyone pays on time and one person collects each round. The hard part is remembering what you have put in. Here is a simple way to keep it clear.",
    published: "2026-11-16",
    blocks: [
      { kind: "h2", text: "Why it is worth writing down" },
      {
        kind: "p",
        text: "When you pay ₦2,000 every week for months, it is easy to lose count. Which week did you last pay? How much have you put in so far? When is your turn? A notebook can go missing and a message in a chat gets buried. A record you keep yourself, in one place, settles those questions before they become arguments.",
      },
      { kind: "h2", text: "What to write down" },
      {
        kind: "list",
        items: [
          "The name of the group, so you can tell two ajo apart.",
          "How much you pay each time, and how often (daily, weekly or monthly).",
          "Which round you are in, and which turn is yours.",
          "Every payment you make, with the date.",
          "The day you collect, and how much you receive.",
        ],
      },
      { kind: "h2", text: "Step by step" },
      {
        kind: "steps",
        items: [
          { title: "Log each contribution the day you pay", body: "Write the amount, the date and a short note with the group's name, like “Ajo Mama Tola, week 6”. Small, regular amounts are exactly the ones people forget." },
          { title: "Keep ajo apart from your everyday spending", body: "If your ajo money is mixed with bus fare and food, you cannot tell how much you have saved through it. Give it its own label so it is easy to add up. In PennyPlan, ajo and contributions have their own category." },
          { title: "Write down your turn when the group is set", body: "Note the week or month you collect, and the amount you expect. Then you can check, before the day, that the group has the same date as you." },
          { title: "Log the collection as money in", body: "The day you collect, record it as money received, with the group's name. Now your record shows what went in and what came back." },
          { title: "Add it up once a month", body: "Add up your payments for the month and compare them with what the group told you. If the numbers differ, you have the dates and amounts to point to." },
        ],
      },
      {
        kind: "callout",
        title: "A record, not a bank",
        text: "A diary like this keeps your own record. It does not hold the group's money, move money or collect from members. The money stays in your hands and the group's, and PennyPlan only helps you remember what you put in and took out.",
      },
      { kind: "h2", text: "If you run the ajo" },
      {
        kind: "p",
        text: "If you are the one collecting from others, a personal diary does not replace a list of who has paid. Keep that list for the group. What you can still do is record your own contributions and your own collection, so your own money is clear, separate from everyone else's.",
      },
      { kind: "h2", text: "Do it in the app" },
      {
        kind: "p",
        text: "In PennyPlan you can type “ajo 2000 week 6”, say it by voice, or send it on WhatsApp, and it is added to your diary under ajo and contributions. When your turn comes, log the collection as money received.",
      },
    ],
    related: ["budget-on-a-daily-income", "track-and-pay-off-debt"],
  },
  {
    slug: "budget-on-a-daily-income",
    title: "How to budget when you earn daily or irregularly",
    metaTitle: "How to budget on a daily or irregular income (with an example)",
    description: "A practical way to plan your money when you are paid daily, weekly or whenever customers pay, with a worked example in naira.",
    intro: "Most budgeting advice assumes a salary that arrives on the 28th. If you trade, drive, braid hair or take gigs, some days bring ₦12,000 and some bring nothing. This method is built for that.",
    published: "2026-11-16",
    blocks: [
      { kind: "h2", text: "Plan on your low weeks, not your best ones" },
      {
        kind: "p",
        text: "Look at your last four weeks. Take the lowest week, not the average. That is the number you can count on. Anything above it in a good week is extra, and extra is for savings, debts and emergencies, not for stretching the budget.",
      },
      { kind: "h2", text: "A worked example" },
      {
        kind: "p",
        text: "Say your last four weeks were ₦20,000, ₦35,000, ₦25,000 and ₦40,000. You plan on ₦20,000 a week, your lowest. Before you spend anything on daily life, set aside the things you must pay.",
      },
      {
        kind: "list",
        items: [
          "Rent, set aside weekly: ₦5,000",
          "School fees, set aside weekly: ₦4,000",
          "Ajo contribution: ₦3,000",
          "Total set aside: ₦12,000",
        ],
      },
      {
        kind: "p",
        text: "That leaves ₦8,000 for the week. Divided by seven days, that is about ₦1,100 a day for food, transport and data. When you earn ₦35,000 in a week, the extra ₦15,000 does not go into the daily amount. It goes into a buffer for the weeks that come in low.",
      },
      { kind: "h2", text: "Step by step" },
      {
        kind: "steps",
        items: [
          { title: "Find your floor", body: "Write down the income for each of the last four weeks and take the lowest. Update it every month." },
          { title: "Set aside what you must pay first", body: "Break big bills into weekly pieces: rent, school fees, light, data, ajo and any debt you are paying back. Move that money out of your daily reach, or at least mark it as already spent." },
          { title: "Turn what is left into a daily amount", body: "Divide what remains by seven. That is your number for an ordinary day. On a day you earn less, you spend less. On a day you earn more, you still keep to it and the rest builds your buffer." },
          { title: "Write down every spend, even ₦50", body: "Keke, pure water and airtime add up faster than big purchases, and they are the ones you forget. A diary only works if the small things are in it." },
          { title: "Check once a week", body: "On the same day each week, compare what you earned and what you spent. Adjust your floor if your income has moved." },
        ],
      },
      {
        kind: "callout",
        title: "What to do on a bad day",
        text: "If a day goes badly, do not try to catch up by cutting tomorrow to nothing. Spend only what you need, log it, and let your buffer from a better week cover the gap. The point of a buffer is to be used.",
      },
      { kind: "h2", text: "Do it in the app" },
      {
        kind: "p",
        text: "PennyPlan is built for irregular income. Log what you earn and what you spend, by typing, voice or WhatsApp, and it shows what is safe to spend today. It never touches your money; it only keeps the record.",
      },
    ],
    related: ["track-ajo-esusu", "stop-running-out-of-money-before-month-end"],
  },
  {
    slug: "track-and-pay-off-debt",
    title: "How to keep track of your debts and pay them off",
    metaTitle: "How to track your debts and pay them off, step by step",
    description: "A calm, practical way to list what you owe, decide what to pay first, and see your balance drop with every payment, including loan apps, overdrafts and money owed to friends.",
    intro: "Owing money is common, and it gets heavier when you cannot say exactly how much you owe or to whom. Writing it all down is the first step, and it is often the hardest.",
    published: "2026-11-17",
    blocks: [
      { kind: "h2", text: "Start by writing down everything you owe" },
      {
        kind: "p",
        text: "Put every debt in one list: a bank overdraft, a loan app, money you borrowed from a friend or family member, goods you took on credit. For each one, write who it is, how much you owe now, the date it is due, and whether it adds fees or interest. Seeing the full picture is stressful for a few minutes and then it is a relief, because a clear number is easier to deal with than a vague worry.",
      },
      { kind: "h2", text: "A worked example" },
      {
        kind: "p",
        text: "Say you owe three people: a loan app ₦15,000 that adds charges the longer it runs, a Kuda overdraft of ₦30,000, and a friend, Tunde, ₦20,000. That is ₦65,000 in total. You can put ₦10,000 a week towards debts.",
      },
      {
        kind: "list",
        items: [
          "Weeks 1 and 2: pay the loan app first, ₦10,000 and then ₦5,000. It is the one that costs you more every day it stays open.",
          "Weeks 3 to 5: put ₦10,000 a week on the overdraft until it is cleared.",
          "Weeks 6 and 7: pay Tunde, ₦10,000 and then ₦10,000.",
          "About 7 weeks in total, if nothing new is added.",
        ],
      },
      { kind: "h2", text: "Step by step" },
      {
        kind: "steps",
        items: [
          { title: "List every debt, with who and how much", body: "Do not leave out the small ones or the ones you are embarrassed about. A debt that is not on the list is the one that surprises you." },
          { title: "Note the due date and any cost", body: "Loan apps and overdrafts often add fees. Those are the ones to clear first. A friend who is not charging you can usually wait a little longer, as long as you keep them informed." },
          { title: "Decide what to pay first", body: "Pay the costliest debt first, while still paying something agreed on the others if you have promised it. If you have no costly debt, clear the smallest one first: finishing one gives you energy for the next." },
          { title: "Set a weekly amount you can keep", body: "Choose a figure you can pay even in a bad week. A smaller amount you actually pay beats a bigger one you skip. Treat it as a bill, not as leftovers." },
          { title: "Record every payment the day you make it", body: "Write the amount and the date. Watching the balance fall is what keeps people going." },
          { title: "Talk early if you cannot pay", body: "If a week goes badly, tell the person before the due date and offer a smaller amount on a new date. Most people respond better to an early message than to silence." },
        ],
      },
      {
        kind: "callout",
        title: "Before you borrow again",
        text: "Borrowing to repay another debt can start a loop. Before you take a new loan, work out the total you will have to pay back, including fees, and when it falls due. If you cannot see where that money will come from, wait.",
      },
      { kind: "h2", text: "Do it in the app" },
      {
        kind: "p",
        text: "PennyPlan has a My Debts page. Add each person or lender with the amount, a due date and a note, and add several at once if you owe a group. Record each payment as you make it and the balance is worked out for you. You can also send “I owe Tunde 20k for rent” or “paid Tunde 5k” on WhatsApp. PennyPlan only keeps the record: it never pays anyone and never contacts the people you owe.",
      },
    ],
    related: ["stop-running-out-of-money-before-month-end", "budget-on-a-daily-income"],
  },
  {
    slug: "stop-running-out-of-money-before-month-end",
    title: "How to stop running out of money before month end",
    metaTitle: "How to stop running out of money before month end",
    description: "Why the money finishes by the third week, and a simple monthly plan that spreads your pay across the whole month, with a worked example in naira.",
    intro: "Salary comes in on the 25th and by the 12th of the next month it is gone. It is rarely one big purchase. It is usually the first week of feeling rich, a few things you forgot to count, and no plan for the rest of the month.",
    published: "2026-11-17",
    blocks: [
      { kind: "h2", text: "Why it happens" },
      {
        kind: "list",
        items: [
          "The first week feels generous, so you spend as if the whole month's money is today's money.",
          "Fixed costs such as rent, school fees, data and ajo are not set aside, so they arrive when the cash is already gone.",
          "Small spends such as keke, airtime, POS charges and snacks are not written down, so they are invisible until they have added up.",
          "Nobody is checking in the middle of the month, so there is no moment to correct course.",
        ],
      },
      { kind: "h2", text: "A worked example" },
      {
        kind: "p",
        text: "Say your pay is ₦150,000 for the month. First set aside what you must pay: rent ₦40,000, school and transport ₦30,000, ajo ₦10,000 and debt repayment ₦10,000. That is ₦90,000. What is left is ₦60,000, which is the money for daily life.",
      },
      {
        kind: "list",
        items: [
          "₦60,000 divided by 30 days is ₦2,000 a day.",
          "As a week, that is ₦14,000 for food, transport, data and everything else.",
          "Spend ₦1,200 on a day and the extra ₦800 stays in your week. Spend ₦3,000 and you know tomorrow has to be smaller.",
        ],
      },
      { kind: "h2", text: "Step by step" },
      {
        kind: "steps",
        items: [
          { title: "On pay day, set aside the fixed costs first", body: "Before anything else, move or mark the money for rent, fees, ajo and debts. If it is still in your hand it will be spent." },
          { title: "Turn the rest into a daily and weekly amount", body: "Divide what remains by the number of days left. Write down the weekly figure too, because it is easier to keep to." },
          { title: "Write down every spend, even ₦50", body: "Pure water, keke, airtime and POS charges are where the money leaks. You cannot fix a leak you cannot see." },
          { title: "Check in on the 7th, 14th and 21st", body: "Compare what you have spent with where you planned to be. If you are ahead, keep the extra. If you are behind, lower the next week's amount before it becomes a crisis." },
          { title: "Plan for the months that are bigger", body: "School fees, festive seasons and family events are known in advance. Put a little aside each month so they do not break the plan." },
          { title: "Keep a small buffer", body: "Even ₦5,000 left untouched means a bad day is an inconvenience, not an emergency." },
        ],
      },
      {
        kind: "callout",
        title: "Find your own leaks",
        text: "After two weeks of writing everything down, look at what you spent most on. Most people are surprised by data, airtime, transfer and POS charges, and small food spends. The biggest fix is usually in a category you did not suspect.",
      },
      { kind: "h2", text: "Do it in the app" },
      {
        kind: "p",
        text: "In PennyPlan you can type, say, or send each spend on WhatsApp in a few seconds, and it shows what is safe to spend today and where your money went this week and this month. It only keeps the record; it never holds or moves your money.",
      },
    ],
    related: ["budget-on-a-daily-income", "track-and-pay-off-debt"],
  },
];

export const guideBySlug = (slug: string): Guide | undefined => GUIDES.find((g) => g.slug === slug);
