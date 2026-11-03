import { blanksOf } from "./format";

/**
 * The automatic checks (docs/v2/SPEC_LANGUAGES.md, section 9). A wording that fails any of them is never promoted, whoever
 * wrote it. Each returns a short, plain reason.
 */
export interface Glossary {
  /** words that must appear unchanged in every language when the English has them */
  keep: readonly string[];
  /**
   * words the owner has agreed for a concept, per language (from the owner's review). When the English line has the concept
   * (`en`, matched as a whole word, plural allowed), the wording must use one of that language's agreed forms. Languages with
   * no entry for a term are not checked for it. Forms are compared without regard to case.
   */
  terms?: readonly { en: string; use: Readonly<Record<string, readonly string[]>> }[];
}

export interface CheckOptions {
  glossary: Glossary;
  /** a button or a title can only grow a little; a paragraph a bit more */
  kind?: "short" | "long";
  /** the language of the wording (`IG`, `YO`, ...), so the agreed terms for that language can be checked */
  lang?: string;
}

const URL_OR_CONTACT = /(https?:\/\/|www\.|@[a-z0-9-]+\.[a-z]{2,}|\+?\d[\d\s-]{8,}\d)/i;
const MARKUP = /<[a-z/][^>]*>/i;
export const MAX_SUGGESTION_CHARS = 500;

const numbersIn = (text: string): string[] => (text.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[,.]+$/, ""));

export function checkLine(english: string, wording: string, options: CheckOptions): string[] {
  const problems: string[] = [];
  const text = wording.trim();
  if (!text) return ["The wording is empty."];
  if (text.length > MAX_SUGGESTION_CHARS) problems.push(`Longer than ${MAX_SUGGESTION_CHARS} characters.`);

  const want = [...blanksOf(english)].sort();
  const have = [...blanksOf(text)].sort();
  if (want.join("|") !== have.join("|")) problems.push(`The blanks do not match the English (${want.map((w) => `{${w}}`).join(" ") || "none"}).`);

  const missingNumbers = numbersIn(english).filter((n) => !text.includes(n));
  if (missingNumbers.length > 0) problems.push(`Numbers from the English are missing: ${missingNumbers.join(", ")}.`);
  if (english.includes("₦") && !text.includes("₦")) problems.push("The naira sign is missing.");

  for (const term of options.glossary.keep) {
    if (english.toLowerCase().includes(term.toLowerCase()) && !text.toLowerCase().includes(term.toLowerCase())) problems.push(`"${term}" must stay as it is.`);
  }
  const lower = text.normalize("NFC").toLowerCase();
  for (const term of options.glossary.terms ?? []) {
    const forms = options.lang ? term.use[options.lang] : undefined;
    if (!forms || !new RegExp(`\\b${term.en}s?\\b`, "i").test(english)) continue;
    if (!forms.some((f) => lower.includes(f.normalize("NFC").toLowerCase()))) problems.push(`"${term.en}" should be written ${forms.map((f) => `"${f}"`).join(" or ")}.`);
  }
  if (/pennyplan/i.test(text) && !text.includes("PennyPlan")) problems.push('The app is spelled "PennyPlan".');

  if (URL_OR_CONTACT.test(text) && !URL_OR_CONTACT.test(english)) problems.push("It adds a link, an email or a phone number.");
  if (MARKUP.test(text) && !MARKUP.test(english)) problems.push("It adds markup.");

  const limit = options.kind === "long" ? 1.6 : 1.4;
  if (english.length >= 12 && text.length > english.length * limit + 8) problems.push(`Much longer than the English (${text.length} against ${english.length} characters).`);
  return problems;
}
