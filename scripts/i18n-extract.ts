/**
 * Writes the English lines of every area that has moved onto the language system into lib/i18n/locales/en.areas.json (en.json keeps only the lines written by hand).
 *
 *   pnpm i18n:extract
 *
 * The English copy files in lib/messages stay the place English is edited; run this after changing one. Lines that do not
 * Lines written by hand (the asks, the notification notes, the language note) live in en.json and are never touched here.
 * A test fails if en.areas.json is out of step with the copy files, so a forgotten run cannot ship.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { extract } from "../lib/i18n/copy";
import { AREAS } from "../lib/i18n/areas";

const file = path.join(process.cwd(), "lib", "i18n", "locales", "en.areas.json");
const lines: Record<string, unknown> = {};
for (const area of AREAS) for (const [key, line] of Object.entries(extract(area))) lines[key] = line;
writeFileSync(file, JSON.stringify(lines, null, 2) + "\n");
console.log(`${Object.keys(lines).length} lines from ${AREAS.length} areas written to en.areas.json.`);
