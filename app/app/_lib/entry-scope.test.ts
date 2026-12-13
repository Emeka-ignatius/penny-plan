import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Business mode (docs/business_v1/SPEC_BUSINESS.md section 3): business money never counts in a personal number. On the phone that
 * means every screen that reads the diary says which entries it is about. This guard fails when a read does not choose, or when a
 * screen outside the list below asks for business or every entry. (The same idea as the API's `entry-scope.unit.spec.ts`.)
 */
const ROOT = join(__dirname, "..", "..", "..");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "node_modules" || name === ".next" ? [] : sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const files = [...sourceFiles(join(ROOT, "app")), ...sourceFiles(join(ROOT, "lib"))].map((path) => ({ path: relative(ROOT, path).split("\\").join("/"), text: readFileSync(path, "utf8") }));

/** The only places that read every entry on the phone, and why. Anywhere else must read "personal". */
const MAY_READ_ALL: Record<string, string> = {
  "app/app/_lib/ensure-covered.ts": "how far back the phone reaches, whatever kind of entry (the server's list holds both kinds)",
  "app/app/activity/_components/activity-screen.tsx": "where to carry on from when loading older entries (the server's page holds both kinds); what is shown is personal",
};
/** The only places that read business entries: the business screens. */
const MAY_READ_BUSINESS: Record<string, string> = {
  "app/app/business/_lib/use-business-entries.ts": "the Business home's own numbers and list, worked out on the phone",
};
/** Direct reads of one entry or of a link on the phone, and why they cannot show business money on a personal screen. */
const DIRECT_READS: Record<string, string> = {
  "app/app/_components/entries/entry-sheet.tsx": "one entry by id; the sheet leaves a business entry out and shows the personal side of a withdrawal read-only",
  "app/app/_components/entries/business-entry-sheet.tsx": "one entry by id, opened only from the business screens; it leaves a personal entry (and the personal side of a withdrawal) out",
  "app/app/budgets/debts/_components/debt-sheet.tsx": "entries that carry one debt's id; a business entry never has a debt",
};

const callsOf = (name: string) =>
  files.flatMap((f) => [...f.text.matchAll(new RegExp(String.raw`\b${name}\(([^()]*(?:\([^()]*\)[^()]*)*)\)`, "g"))].map((m) => ({ file: f.path, args: m[1].split(",").map((a) => a.trim()) })));

describe("which entries a screen reads on the phone", () => {
  it("can see the reads it is meant to check (a guard that finds nothing would pass for the wrong reason)", () => {
    expect(callsOf("recentEntries").length).toBeGreaterThanOrEqual(5);
    expect(callsOf("useLocalEntries").length).toBeGreaterThanOrEqual(1);
    expect(callsOf("recentEntries").some((c) => c.file === "app/app/_lib/use-diary.ts" && c.args[2] === '"personal"')).toBe(true); // Home
  });

  it("every read of recent entries says personal, business or all", () => {
    const unchosen = callsOf("recentEntries")
      // (the hook passes its caller's scope along; its callers are checked by the next test)
      .filter((c) => c.file !== "lib/offline-sync/outbox.ts" && c.file !== "app/app/_lib/use-local-entries.ts")
      .filter((c) => !/^"(personal|business|all)"$/.test(c.args[2] ?? ""));
    expect(unchosen.map((c) => `${c.file}: recentEntries(${c.args.join(", ")})`)).toEqual([]);
  });

  it("every use of the entries hook says personal, business or all", () => {
    const unchosen = callsOf("useLocalEntries")
      .filter((c) => c.file !== "app/app/_lib/use-local-entries.ts")
      .filter((c) => !/^"(personal|business|all)"$/.test(c.args[0] ?? ""));
    expect(unchosen.map((c) => `${c.file}: useLocalEntries(${c.args.join(", ")})`)).toEqual([]);
  });

  it("only the listed places read every entry, and only the business screens read business entries", () => {
    const uses = [...callsOf("recentEntries").map((c) => ({ ...c, scope: c.args[2] })), ...callsOf("useLocalEntries").map((c) => ({ ...c, scope: c.args[0] }))];
    const stray = (scope: string, allowed: Record<string, string>) => uses.filter((u) => u.scope === `"${scope}"` && !(u.file in allowed)).map((u) => `${u.file} reads "${scope}"`);
    expect([...stray("all", MAY_READ_ALL), ...stray("business", MAY_READ_BUSINESS)]).toEqual([]);
    // and a listed file reads "all" once, for the one reason given, not wherever it likes
    for (const file of Object.keys(MAY_READ_ALL)) expect(uses.filter((u) => u.file === file && u.scope === '"all"').length, file).toBe(1);
    // and the business screens read business entries, never personal or every entry: the Business home must not show personal money
    for (const file of Object.keys(MAY_READ_BUSINESS)) expect(uses.filter((u) => u.file === file).map((u) => u.scope), file).toEqual(['"business"']);
  });

  it("only the listed places read the phone's entries directly", () => {
    const direct = files.filter((f) => f.path.startsWith("app/") && /\.db\s*\.entries\s*\.(where|get|toArray|orderBy|filter|toCollection|each)\b|\bdb\.entries\b/.test(f.text)).map((f) => f.path);
    expect(direct.filter((p) => !(p in DIRECT_READS))).toEqual([]);
  });

  it("the lists above name files that exist and still do what they say", () => {
    for (const path of [...Object.keys(MAY_READ_ALL), ...Object.keys(MAY_READ_BUSINESS), ...Object.keys(DIRECT_READS)]) expect(files.some((f) => f.path === path), path).toBe(true);
  });
});
