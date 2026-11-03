import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BLAME, JARGON } from "../messages/rules";
import { checkLine } from "./checks";
import glossary from "./glossary.json";
import { blanksOf, interpolate } from "./format";
import { CRITICAL } from "./index";
import { LANGUAGES, localeFile, pickableLanguages } from "./languages";
import { createText, hashOf, isCritical, whyNotShown, type Locale } from "./text";

const dir = path.join(__dirname, "locales");
const read = (file: string): Locale => JSON.parse(readFileSync(path.join(dir, file), "utf8"));
const ENGLISH = ["en.json", "en.areas.json"]; // the hand-written lines, and the lines taken from the copy files
const en: Locale = { ...read("en.json"), ...read("en.areas.json") };

describe("filling in blanks", () => {
  it("fills named blanks and leaves unknown ones visible rather than dropping them", () => {
    expect(interpolate("How far, {name}", { name: "Ada" })).toBe("How far, Ada");
    expect(interpolate("Hi {who}", {})).toBe("Hi {who}");
  });

  it("chooses the singular for exactly one and the plural otherwise, with # as the number", () => {
    const t = "{count, one {# entry} other {# entries}}";
    expect(interpolate(t, { count: 1 })).toBe("1 entry");
    expect(interpolate(t, { count: 0 })).toBe("0 entries");
    expect(interpolate(t, { count: 3 })).toBe("3 entries");
  });

  it("lists the blanks of a line, plural names included", () => {
    expect(blanksOf("{a} and {count, one {# x} other {# xs}}").sort()).toEqual(["a", "count"]);
    expect(blanksOf("no blanks")).toEqual([]);
  });
});

describe("which wording is shown", () => {
  const source: Locale = {
    "home.hello": { v: "How far" },
    "home.total": { v: "You spent ₦500" },
    "privacy.note": { v: "We keep it private" },
  };
  const t = (locale: Locale | null) => createText(source, locale, CRITICAL);

  it("shows English when there is no language file yet, or no line", () => {
    expect(t(null)("home.hello")).toBe("How far");
    expect(t({})("home.hello")).toBe("How far");
  });

  it("never shows a draft, or a line with no state", () => {
    expect(t({ "home.hello": { v: "X", s: "draft" } })("home.hello")).toBe("How far");
    expect(t({ "home.hello": { v: "X" } })("home.hello")).toBe("How far");
  });

  it("shows a reviewed line and a line the community approved", () => {
    expect(t({ "home.hello": { v: "Reviewed", s: "reviewed" } })("home.hello")).toBe("Reviewed");
    expect(t({ "home.hello": { v: "Approved", s: "community" } })("home.hello")).toBe("Approved");
  });

  it("shows a critical line (an amount, or privacy) only when the owner reviewed it, never on votes alone", () => {
    expect(isCritical("home.total", "You spent ₦500", CRITICAL)).toBe(true);
    expect(isCritical("privacy.note", "We keep it private", CRITICAL)).toBe(true);
    expect(isCritical("home.hello", "How far", CRITICAL)).toBe(false);
    expect(t({ "home.total": { v: "A", s: "community" } })("home.total")).toBe("You spent ₦500");
    expect(t({ "home.total": { v: "A ₦500", s: "reviewed" } })("home.total")).toBe("A ₦500");
    expect(t({ "privacy.note": { v: "B", s: "community" } })("privacy.note")).toBe("We keep it private");
  });

  it("waits for a new look when the English changed after the line was written", () => {
    const line = { v: "Old", s: "reviewed", src: hashOf("How far") } as const;
    expect(t({ "home.hello": line })("home.hello")).toBe("Old");
    expect(whyNotShown("home.hello", { "home.hello": { v: "How are you" } }, line, CRITICAL)).toBe("stale");
  });

  it("fills blanks in whichever wording is chosen", () => {
    const named: Locale = { "home.hello": { v: "How far, {name}" } };
    const tt = createText(named, { "home.hello": { v: "Ẹ n lẹ, {name}", s: "reviewed" } }, CRITICAL);
    expect(tt("home.hello", { name: "Ada" })).toBe("Ẹ n lẹ, Ada");
  });

  it("gives the same fingerprint every time and a different one for different text", () => {
    expect(hashOf("abc")).toBe(hashOf("abc"));
    expect(hashOf("abc")).not.toBe(hashOf("abd"));
    expect(hashOf("abc")).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("the automatic checks", () => {
  const ok = (english: string, wording: string) => checkLine(english, wording, { glossary });

  it("accepts a faithful wording", () => {
    expect(ok("Safe to spend today: {amount}", "Wetin you fit spend today: {amount}")).toEqual([]);
  });

  it("catches a missing or added blank", () => {
    expect(ok("Hi {name}", "Hi")).not.toEqual([]);
    expect(ok("Hi", "Hi {name}")).not.toEqual([]);
  });

  it("catches a lost number or naira sign", () => {
    expect(ok("You used 90% of it", "You don use am")).not.toEqual([]);
    expect(ok("Budget: ₦5,000", "Budget: 5,000")).not.toEqual([]);
    expect(ok("Budget: ₦5,000", "Budget: ₦5,000")).toEqual([]);
  });

  it("keeps the fixed words, and the app's spelling", () => {
    expect(ok("Ask Penny anytime", "Ask anytime")).not.toEqual([]);
    expect(ok("Welcome to PennyPlan", "Welcome to pennyplan")).not.toEqual([]);
  });

  it("uses the words the owner agreed for each language", () => {
    const yo = (english: string, wording: string) => checkLine(english, wording, { glossary, lang: "YO" });
    expect(yo("Add a budget", "Fi ètò ìnáwó kún")).toEqual([]);
    expect(yo("Add a budget", "Fi ìwé ìnáwó kún")).not.toEqual([]);
    expect(yo("Check your connection", "Ṣàyẹ̀wò ìsopọ̀ rẹ")).not.toEqual([]);
    expect(checkLine("Send a link", "Aiko mahaɗin", { glossary, lang: "HA" })).toEqual([]);
    expect(checkLine("Add a budget", "anything", { glossary, lang: "PCM" })).toEqual([]); // no agreed wording for Pidgin: not checked
  });

  it("refuses links, emails, phone numbers and markup that were not in the English", () => {
    for (const bad of ["See https://example.com", "Write to a@b.com", "Call 08012345678", "Hi <b>there</b>"]) expect(ok("Hello there my friend", bad)).not.toEqual([]);
  });

  it("refuses a wording much longer than the English, or an empty or enormous one", () => {
    expect(ok("Not now", "x".repeat(60))).toEqual([]); // short English is not length-checked
    expect(ok("Open it in one tap and use it with no signal", "x".repeat(200))).not.toEqual([]);
    expect(ok("Hello there my friend", "  ")).not.toEqual([]);
    expect(ok("Hello there my friend", "x".repeat(501))).not.toEqual([]);
  });
});

describe("the language files", () => {
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

  it("has one file per language in the config, and nothing else", () => {
    expect(files.filter((f) => f !== "en.areas.json").sort()).toEqual(LANGUAGES.map((l) => localeFile(l.code)).sort());
  });

  it("offers every language that covers the core set in the picker", () => {
    expect(pickableLanguages().map((l) => l.code)).toEqual(["EN", "PCM", "IG", "YO", "HA"]);
  });

  it("writes every English line in plain words: no technical terms, no blame, nothing about holding money", () => {
    for (const [key, line] of Object.entries(en)) {
      const words = line.v.replace(/₦?\d[\d,.]*/g, ""); // an amount is not a word (the 500 in "airtime 500" is not an error code)
      expect(words, key).not.toMatch(JARGON);
      expect(words, key).not.toMatch(BLAME);
      expect(line.v, key).not.toMatch(/\b(deposit|withdraw|send money|fund your|balance in pennyplan)\b/i);
    }
  });

  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json") && !ENGLISH.includes(f))) {
    describe(file, () => {
      const locale = read(file);
      it("only has lines that exist in English, each with a state", () => {
        for (const [key, line] of Object.entries(locale)) {
          expect(en[key], `${key} is not an English line`).toBeDefined();
          expect(["reviewed", "community", "draft"], key).toContain(line.s);
        }
      });
      it("passes the automatic checks on every line, drafts included, so a draft can be promoted as it is", () => {
        for (const [key, line] of Object.entries(locale)) expect(checkLine(en[key].v, line.v, { glossary, lang: file.replace(".json", "").toUpperCase() }), key).toEqual([]);
      });
    });
  }
});
