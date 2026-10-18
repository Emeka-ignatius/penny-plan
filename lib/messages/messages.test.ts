import { describe, expect, it } from "vitest";
import { formatNaira, formatNairaShort, parseNairaInput } from "@/lib/money";
import { allMessages, friendlyError, type Lang } from "./messages";
import { BLAME, JARGON } from "./rules";

const LANGS: Lang[] = ["EN", "PCM"];

describe.each(LANGS)("every message (%s) follows the experience rules", (lang) => {
  const messages = allMessages(lang);

  it("has messages to check", () => expect(messages.length).toBeGreaterThan(20));

  it("never shows technical words", () => {
    for (const m of messages) expect(`${m.title} ${m.body}`).not.toMatch(JARGON);
  });

  it("never blames or alarms", () => {
    for (const m of messages) expect(`${m.title} ${m.body}`).not.toMatch(BLAME);
  });

  it("is short enough to read at a glance", () => {
    for (const m of messages) {
      expect(m.title.length).toBeLessThanOrEqual(45);
      expect(m.body.length).toBeLessThanOrEqual(130);
    }
  });

  it("always has both a title and something to do or know", () => {
    for (const m of messages) {
      expect(m.title.trim().length).toBeGreaterThan(3);
      expect(m.body.trim().length).toBeGreaterThan(10);
      expect(m.body.trim()).toMatch(/[.!?"]$/); // a finished sentence
    }
  });

  it("every message that needs the person to act says what to do", () => {
    for (const m of messages.filter((x) => x.next === "sign-in")) expect(m.body.toLowerCase()).toMatch(/sign in|tap/);
    for (const m of messages.filter((x) => x.next === "retry")) expect(m.body.toLowerCase()).toMatch(/try|allow|permission|fewer/);
    for (const m of messages.filter((x) => x.next === "allow")) expect(m.body.toLowerCase()).toMatch(/allow/);
  });
});

describe("reassurance where it is true", () => {
  it("tells people their entries are safe when we cannot reach the server, or are not signed in", () => {
    for (const lang of LANGS) {
      expect(friendlyError({ offline: true }, lang).body.toLowerCase()).toMatch(/saved|save/);
      expect(friendlyError({ code: "SESSION_EXPIRED" }, lang).body.toLowerCase()).toMatch(/saved|save/);
      expect(friendlyError({ code: "INTERNAL_SERVER_ERROR" }, lang).body.toLowerCase()).toMatch(/safe/);
    }
  });
});

describe("friendlyError picks the right words", () => {
  it("treats a lost connection as calm, not an error", () => {
    expect(friendlyError(new TypeError("fetch failed"))).toMatchObject({ title: "No connection right now", tone: "info" });
    expect(friendlyError({ offline: true }).next).toBe("none");
  });

  it("asks for a sign-in when the session ended, offering the button", () => {
    for (const code of ["SESSION_EXPIRED", "UNAUTHORIZED"]) expect(friendlyError({ code })).toMatchObject({ next: "sign-in" });
  });

  it("recognises the unverified-email case and is gentle about it", () => {
    const m = friendlyError({ code: "FORBIDDEN", message: "Please verify your email address using the link we sent, then sign in again." });
    expect(m.title).toBe("One more step");
    expect(friendlyError({ code: "FORBIDDEN", message: "Insufficient permissions" }).title).toBe("That didn't work");
  });

  it.each([
    ["amountKobo: amountKobo must be a whole number of kobo (no decimals)", "Type the amount in naira"],
    ["amountKobo: amountKobo must be greater than zero", "more than ₦0"],
    ["amountKobo: amountKobo must be at most 2000000000", "too large"],
    ["occurredAt: occurredAt cannot be in the future", "hasn't come yet"],
    ["occurredAt: must be an ISO 8601 date-time, e.g. 2026-10-16T09:30:00Z", "couldn't read that date"],
    ["categoryId: unknown category", "isn't available"],
    ["categoryId: this is an income category, but the entry is an expense", "other kind"],
    ["accountId: unknown account", "isn't available"],
    ["text: text must not be empty", "Write it the way"],
    ["timezone: must be an IANA time zone, e.g. Africa/Lagos", "time zone"],
    ["quietHours: start and end must be different times", "different"],
    ["channels: turn on WhatsApp messages (consent) before choosing WhatsApp", "agree to WhatsApp"],
    ["channels: add an email address to your account before choosing email", "Add an email address"],
    ['confirmation: type exactly "DELETE MY ACCOUNT" to confirm', "exactly"],
  ])("turns the validation detail %j into a correctable message", (detail, expectedWords) => {
    const m = friendlyError({ code: "BAD_REQUEST", message: "Validation failed", details: [detail] });
    expect(`${m.title} ${m.body}`).toContain(expectedWords);
    expect(m.next).toBe("fix");
  });

  it("uses the FIRST recognisable problem when there are several", () => {
    const m = friendlyError({ code: "BAD_REQUEST", details: ["note: Too long", "amountKobo: amountKobo must be greater than zero"] });
    expect(m.title).toBe("Check the amount");
  });

  it("still gives a helpful message for a validation problem it does not recognise", () => {
    expect(friendlyError({ code: "BAD_REQUEST", details: ["something: new and unexpected"] }).title).toBe("Let's check that");
    expect(friendlyError({ code: "BAD_REQUEST" }).next).toBe("fix");
  });

  it("separates a duplicate budget from a duplicate name", () => {
    expect(friendlyError({ code: "CONFLICT", message: "You already have a weekly budget for that. Change its amount instead." }).title).toBe("You already have this budget");
    expect(friendlyError({ code: "CONFLICT", message: "You already have an account with that name" }).title).toBe("You already have that");
  });

  it.each(["UPSTREAM_UNAVAILABLE", "SERVICE_UNAVAILABLE", "INTERNAL_SERVER_ERROR", "NOT_CONFIGURED", "BAD_GATEWAY"])("treats %s as OUR trouble, never the person's", (code) => {
    expect(friendlyError({ code }).title).toBe("We're having trouble");
  });

  it("never throws and never returns something technical, whatever it is given", () => {
    for (const weird of [undefined, null, 42, "boom", {}, [], { code: 500 }, { code: "SOMETHING_NEW" }, new Error("ECONNRESET stack at foo.ts:1")]) {
      const m = friendlyError(weird);
      expect(`${m.title} ${m.body}`).not.toMatch(JARGON);
      expect(m.title.length).toBeGreaterThan(0);
    }
  });

  it("speaks Pidgin when asked, and falls back to English for anything not yet translated", () => {
    expect(friendlyError({ offline: true }, "PCM").title).toBe("No network for now");
    expect(friendlyError({ code: "CONFLICT", message: "name" }, "PCM").title).toBe("You already have that"); // not translated yet
  });
});

describe("money: people type and read naira, never kobo", () => {
  it.each([
    [150000, "₦1,500"],
    [150050, "₦1,500.50"],
    [5, "₦0.05"],
    [0, "₦0"],
    [100, "₦1"],
    [2_000_000_000, "₦20,000,000"],
    [-250000, "-₦2,500"],
  ])("shows %d kobo as %s", (kobo, expected) => expect(formatNaira(kobo)).toBe(expected));

  it.each([
    [1_500_000, "₦15k"],
    [250_000_000, "₦2.5m"],
    [150_000, "₦1,500"],
    [100_000_000, "₦1m"],
  ])("shows %d kobo in short form as %s", (kobo, expected) => expect(formatNairaShort(kobo)).toBe(expected));

  it.each([
    ["1500", 150000],
    ["1,500", 150000],
    ["₦1,500", 150000],
    ["N1500", 150000],
    ["#1500", 150000],
    ["1500 naira", 150000],
    ["1.5k", 150000],
    ["1.25k", 125000],
    ["0.5k", 50000],
    ["2.5m", 250_000_000],
    ["1500.50", 150050],
    ["  500  ", 50000],
    ["5K", 500000],
  ])("reads %j as %d kobo", (text, kobo) => expect(parseNairaInput(text)).toEqual({ ok: true, kobo }));

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["abc", "unreadable"],
    ["1,5", "unreadable"],
    ["12.345", "unreadable"],
    ["-500", "unreadable"],
    ["1e5", "unreadable"],
    ["0", "zero"],
    ["0.00", "zero"],
    ["21m", "too-big"],
    ["999999999999999999", "too-big"],
  ])("says why it cannot read %j: %s", (text, reason) => expect(parseNairaInput(text)).toEqual({ ok: false, reason }));

  it("round-trips: what you type is what you see", () => {
    for (const text of ["1500", "250", "99999", "1.5k", "12,345"]) {
      const parsed = parseNairaInput(text);
      expect(parsed.ok).toBe(true);
      if (parsed.ok) expect(formatNaira(parsed.kobo)).toMatch(/^₦[\d,]+(\.\d\d)?$/);
    }
  });
});

describe("the AI gateway's reasons get their own kind words", () => {
  it.each([
    ["CONSENT_REQUIRED", "Allow voice and Penny first", "allow"],
    ["QUOTA_REACHED", "That's enough for today", "none"],
    ["AI_NOT_CONFIGURED", "Not switched on yet", "none"],
    ["AI_UNAVAILABLE", "Penny is busy", "retry"],
    ["NOTHING_HEARD", "We didn't hear anything", "retry"],
  ])("%s", (reason, title, next) => {
    for (const code of ["FORBIDDEN", "TOO_MANY_REQUESTS", "SERVICE_UNAVAILABLE", "BAD_GATEWAY", "UNPROCESSABLE_ENTITY"]) {
      expect(friendlyError({ code, details: { reason } })).toMatchObject({ title, next });
    }
  });
  it("still treats an ordinary forbidden or busy server the old way", () => {
    expect(friendlyError({ code: "BAD_GATEWAY" }).title).toBe("We're having trouble");
    expect(friendlyError({ code: "FORBIDDEN", details: { other: 1 } }).title).toBe("That didn't work");
  });
});
