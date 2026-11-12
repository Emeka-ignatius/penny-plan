/**
 * Questions people ask, answered once. The landing page shows the ones marked `home`; the /faq page shows all of them and sends
 * them to search engines as FAQ data, so keep every answer true to what the app does today.
 */
export interface Faq {
  q: string;
  a: string;
  home?: boolean;
}

export interface FaqGroup {
  title: string;
  items: Faq[];
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    title: "The basics",
    items: [
      {
        q: "What is PennyPlan (Penny Plan)?",
        a: "PennyPlan, sometimes written Penny Plan, is a free money diary app for Nigerians at pennyplan.com.ng. It is not a bank and not a debt advice company. You log what you spend by typing, speaking or forwarding a bank alert, and see what is safe to spend today.",
      },
      {
        q: "What is a money diary app?",
        a: "A money diary is a simple record of what comes in and what goes out, written down as it happens. PennyPlan is a money diary app for Nigerians: you type or say what you spent, and it adds it up so you can see where your money went.",
        home: true,
      },
      { q: "Is PennyPlan free?", a: "Yes. You can start your diary for free, and your first entry takes less than a minute.", home: true },
      { q: "Is PennyPlan a bank or a wallet?", a: "No. PennyPlan does not hold, send or receive money. It is a record of your money, kept by you, so it cannot pay anyone or take anything from you." },
      { q: "Do I need to download it from an app store?", a: "No. PennyPlan is a web app. Open it in your phone's browser and add it to your home screen, and it opens like any other app." },
    ],
  },
  {
    title: "Privacy and safety",
    items: [
      {
        q: "Does PennyPlan need my bank login or hold my money?",
        a: "No. PennyPlan never asks for your bank login and never holds your money. It only keeps a record of what you tell it, or what you forward from your bank alerts.",
        home: true,
      },
      { q: "Who can see my entries?", a: "Your diary belongs to you. The privacy policy explains exactly what PennyPlan collects, why, who helps us handle it, and the choices you have." },
      { q: "Can PennyPlan pay or contact the people I owe?", a: "No. The debts list is only a record for you. PennyPlan never pays anyone and never contacts anyone on your behalf." },
    ],
  },
  {
    title: "Adding entries",
    items: [
      {
        q: "Can I track my spending on WhatsApp?",
        a: "Yes. Send a message like “Bought rice 5k” to PennyPlan on WhatsApp and it is added to your diary. You can write it in English or Pidgin.",
        home: true,
      },
      { q: "Can I forward my bank alerts?", a: "Yes. Forward a bank alert and PennyPlan reads the amount for you, so you do not have to type it again." },
      {
        q: "Does it work without internet?",
        a: "Yes. You can add entries with no signal, and they are saved on your phone and sent when you are back online.",
        home: true,
      },
      { q: "Can I write amounts like 5k or 1.5m?", a: "Yes. Short forms such as 5k, 20k and 1.5m are understood, as well as full amounts like ₦5,000." },
    ],
  },
  {
    title: "Budgets, ajo and debts",
    items: [
      {
        q: "How do I keep track of ajo or esusu?",
        a: "Log each contribution and each collection as an entry, so your ajo sits in the same diary as your bank, wallet and cash instead of a separate notebook.",
        home: true,
      },
      { q: "What does “safe to spend” mean?", a: "It is what is left for today after the money you have already planned for is set aside, so you can spend without worrying that it belongs to something else." },
      { q: "Can I track money I owe?", a: "Yes. Add who you owe and how much, record each payment as you make it, and see what is left. You can add several people at once, and you can also add a debt by sending a message on WhatsApp." },
    ],
  },
];

export const ALL_FAQ: Faq[] = FAQ_GROUPS.flatMap((g) => g.items);
export const HOME_FAQ: Faq[] = ALL_FAQ.filter((f) => f.home);
