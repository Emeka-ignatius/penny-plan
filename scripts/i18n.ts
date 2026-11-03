/**
 * The language report (docs/v2/SPEC_LANGUAGES.md, sections 9 and 13).
 *
 *   pnpm i18n:status           how much of each language is shown, waiting, or missing; fails if a shown line breaks a check
 *   pnpm i18n:status --stamp   writes the English fingerprint (`src`) onto reviewed and approved lines that lack one, so a later
 *                              change to the English makes them wait for a new look instead of silently going out of date
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { checkLine } from "../lib/i18n/checks";
import critical from "../lib/i18n/critical.json";
import glossary from "../lib/i18n/glossary.json";
import { LANGUAGES, localeFile } from "../lib/i18n/languages";
import { hashOf, whyNotShown, type Locale } from "../lib/i18n/text";

const dir = path.join(process.cwd(), "lib", "i18n", "locales");
const read = (file: string): Locale => JSON.parse(readFileSync(path.join(dir, file), "utf8"));
const en: Locale = { ...read("en.json"), ...read("en.areas.json") };
const keys = Object.keys(en);
const stamp = process.argv.includes("--stamp");

let failed = false;
const rows: Record<string, string | number>[] = [];

for (const language of LANGUAGES) {
  if (language.code === "EN") continue;
  const file = localeFile(language.code);
  const locale = read(file);
  const count = { shown: 0, draft: 0, stale: 0, needsReview: 0, missing: 0 };
  let stamped = 0;

  for (const key of keys) {
    const line = locale[key];
    if (line && !line.src && (line.s === "reviewed" || line.s === "community") && stamp) {
      line.src = hashOf(en[key].v);
      stamped += 1;
    }
    const why = whyNotShown(key, en, line, critical);
    if (why === null) count.shown += 1;
    else if (why === "draft") count.draft += 1;
    else if (why === "stale") count.stale += 1;
    else if (why === "needs_review") count.needsReview += 1;
    else count.missing += 1;

    if (line) {
      const problems = checkLine(en[key].v, line.v, { glossary, lang: language.code });
      if (problems.length > 0 && line.s !== "draft") {
        failed = true;
        console.error(`${file}  ${key}: ${problems.join(" ")}`);
      }
    }
  }
  for (const key of Object.keys(locale)) {
    if (en[key]) continue;
    failed = true;
    console.error(`${file}  ${key}: not an English line (remove it).`);
  }
  if (stamp && stamped > 0) writeFileSync(path.join(dir, file), JSON.stringify(locale, null, 2) + "\n");

  rows.push({
    language: `${language.name} (${language.status})`,
    shown: count.shown,
    "waiting for review": count.draft,
    "needs the owner": count.needsReview,
    "English changed": count.stale,
    missing: count.missing,
    "% shown": Math.round((count.shown / keys.length) * 100),
    ...(stamp ? { stamped } : {}),
  });
}

console.log(`${keys.length} English lines.`);
console.table(rows);
if (failed) {
  console.error("\nSome lines that would be shown fail the automatic checks.");
  process.exit(1);
}
