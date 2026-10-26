/**
 * Writes the English lines of every area that has moved onto the language system into lib/i18n/locales/en.json.
 *
 *   pnpm i18n:extract
 *
 * The English copy files in lib/messages stay the place English is edited; run this after changing one. Lines that do not
 * belong to an area (the asks, the notification notes, the language note) are left as they are. A test fails if en.json is
 * out of step with the copy files, so a forgotten run cannot ship.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { extract } from "../lib/i18n/copy";
import { AREAS } from "../lib/i18n/areas";
import type { Locale } from "../lib/i18n/text";

const file = path.join(process.cwd(), "lib", "i18n", "locales", "en.json");
const current: Locale = JSON.parse(readFileSync(file, "utf8"));
const prefixes = AREAS.map((a) => `${a.name}.`);

const next: Record<string, unknown> = {};
for (const [key, line] of Object.entries(current)) if (!prefixes.some((p) => key.startsWith(p))) next[key] = line;
let added = 0;
for (const area of AREAS) {
  for (const [key, line] of Object.entries(extract(area))) {
    next[key] = line;
    added += 1;
  }
}
writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
console.log(`${added} lines from ${AREAS.length} areas; ${Object.keys(next).length} English lines in all.`);
