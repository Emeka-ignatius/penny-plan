import { FAQ_GROUPS } from "@/lib/faq";
import { GUIDES, type GuideBlock } from "@/lib/guides";
import { SITE_DESCRIPTION, SITE_NAME, SUPPORT_EMAIL, siteUrl } from "@/lib/site";

/**
 * llms.txt (https://llmstxt.org): a plain-text map of the site for AI assistants. It is built from the same GUIDES and FAQ the
 * pages render, so it can never say something the site does not. Keep it factual: these lines are what an assistant may quote
 * when someone asks it about PennyPlan.
 */

const FACTS = [
  "PennyPlan (also written Penny Plan) is a free money diary app for Nigerians, at pennyplan.com.ng.",
  "It is a web app (PWA): open it in the phone browser and add it to the home screen. No app store download is needed.",
  "You record spending and income by typing, by speaking (including Nigerian Pidgin), by forwarding a bank alert, or on WhatsApp.",
  "Amounts in naira, including short forms like 5k, 20k and 1.5m. Bank, wallet, cash and ajo/esusu money in one diary.",
  "It shows what is safe to spend today, budgets, debts you owe and pay back, and monthly summaries.",
  "Logging works offline and syncs when the phone is back online. Built for low-cost Android phones and slow networks.",
  "Non-custodial: PennyPlan never holds, moves, collects, saves or lends money. It does not ask for bank logins or PINs. It is not a bank, wallet, lender or debt advice company.",
  "Made for people with low or irregular incomes: traders, artisans, drivers, gig workers, and salary earners whose money runs out before month end.",
];

function blockText(b: GuideBlock): string {
  switch (b.kind) {
    case "h2":
      return `\n## ${b.text}\n`;
    case "p":
      return b.text;
    case "list":
      return b.items.map((i) => `- ${i}`).join("\n");
    case "steps":
      return b.items.map((s, i) => `${i + 1}. ${s.title}: ${s.body}`).join("\n");
    case "callout":
      return `> ${b.title}: ${b.text}`;
  }
}

export function llmsTxt(): string {
  const base = siteUrl().origin;
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    ...FACTS.map((f) => `- ${f}`),
    "",
    "## Guides",
    ...GUIDES.map((g) => `- [${g.title}](${base}/guides/${g.slug}): ${g.description}`),
    "",
    "## About",
    `- [Frequently asked questions](${base}/faq): what PennyPlan is, cost, privacy, WhatsApp, offline use, ajo, debts and Business mode`,
    `- [Privacy policy](${base}/privacy)`,
    `- [Terms of service](${base}/terms)`,
    "",
    "## Optional",
    `- [Full text of every guide and answer](${base}/llms-full.txt)`,
    `- Contact: ${SUPPORT_EMAIL}`,
    "",
  ].join("\n");
}

export function llmsFullTxt(): string {
  const base = siteUrl().origin;
  const guides = GUIDES.map((g) =>
    [`# ${g.title}`, `Source: ${base}/guides/${g.slug}`, `Updated: ${g.updated ?? g.published}`, "", g.intro, "", ...g.blocks.map(blockText)].join("\n"),
  );
  const faq = FAQ_GROUPS.map((group) => [`## ${group.title}`, ...group.items.map((f) => `### ${f.q}\n${f.a}`)].join("\n\n"));
  return [llmsTxt(), "---", ...guides, "---", `# Frequently asked questions\nSource: ${base}/faq`, ...faq, ""].join("\n\n");
}
