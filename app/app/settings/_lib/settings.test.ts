import { describe, expect, it } from "vitest";
import { ACCOUNT_PRESETS, agreementLines, DELETE_PHRASE, initials, nameTaken, phraseMatches, presetsLeft, reminderTimeOk, sharedQuiet, validQuiet, withChannel, zoneChoices, zoneName } from "./settings";

describe("money channels", () => {
  it("offers a one-tap list with the right kind for each", () => {
    expect(ACCOUNT_PRESETS.find((p) => p.name === "OPay")?.type).toBe("WALLET");
    expect(ACCOUNT_PRESETS.find((p) => p.name === "GTBank")?.type).toBe("BANK");
    expect(ACCOUNT_PRESETS.find((p) => p.name === "Cash")?.type).toBe("CASH");
    expect(ACCOUNT_PRESETS.find((p) => p.name === "Ajo")?.type).toBe("AJO");
  });

  it("stops offering the ones already added, ignoring capitals and spaces", () => {
    const left = presetsLeft([{ name: " opay " }, { name: "CASH" }]).map((p) => p.name);
    expect(left).not.toContain("OPay");
    expect(left).not.toContain("Cash");
    expect(left).toContain("Kuda");
  });

  it("knows when a name is already used, except by the one being changed", () => {
    const list = [{ id: "a", name: "OPay" }, { id: "b", name: "Cash" }];
    expect(nameTaken(list, "opay")).toBe(true);
    expect(nameTaken(list, "OPay", "a")).toBe(false);
    expect(nameTaken(list, "Kuda")).toBe(false);
    expect(nameTaken(list, "   ")).toBe(false);
  });
});

describe("where notices go", () => {
  it("turns one channel on or off and leaves the others alone", () => {
    expect(withChannel(["PUSH", "IN_APP"], "EMAIL", true)).toEqual(["PUSH", "IN_APP", "EMAIL"]);
    expect(withChannel(["PUSH", "EMAIL"], "EMAIL", false)).toEqual(["PUSH"]);
    expect(withChannel(["EMAIL"], "EMAIL", true)).toEqual(["EMAIL"]); // never twice
  });
});

describe("quiet hours", () => {
  it("accepts two different clock times, including a window past midnight", () => {
    expect(validQuiet({ start: "22:00", end: "06:00" })).toBe(true);
    expect(validQuiet({ start: "09:30", end: "17:45" })).toBe(true);
  });
  it("refuses the same time twice and anything that is not a clock time", () => {
    expect(validQuiet({ start: "22:00", end: "22:00" })).toBe(false);
    expect(validQuiet({ start: "24:00", end: "06:00" })).toBe(false);
    expect(validQuiet({ start: "9:00", end: "06:00" })).toBe(false);
    expect(validQuiet({ start: "", end: "06:00" })).toBe(false);
  });
  it("is one shared window only when every notice has the same one", () => {
    const q = { start: "22:00", end: "06:00" };
    expect(sharedQuiet([{ quietHours: q }, { quietHours: { ...q } }])).toEqual(q);
    expect(sharedQuiet([{ quietHours: q }, { quietHours: null }])).toBeNull();
    expect(sharedQuiet([{ quietHours: q }, { quietHours: { start: "21:00", end: "06:00" } }])).toBeNull();
    expect(sharedQuiet([{ quietHours: null }])).toBeNull();
    expect(sharedQuiet([])).toBeNull();
  });
});

describe("time zones", () => {
  const all = ["Africa/Abidjan", "Africa/Lagos", "America/New_York", "Europe/London"];
  it("offers the person's own first, then the phone's, then Africa, with no repeats", () => {
    expect(zoneChoices("Africa/Lagos", "Europe/London", all)).toEqual(["Africa/Lagos", "Europe/London", "Africa/Abidjan"]);
    expect(zoneChoices("Africa/Lagos", "Africa/Lagos", all)).toEqual(["Africa/Lagos", "Africa/Abidjan"]);
    expect(zoneChoices("Africa/Lagos", null, all)).toEqual(["Africa/Lagos", "Africa/Abidjan"]);
  });
  it("shows a place, not a path", () => {
    expect(zoneName("Africa/Lagos")).toBe("Lagos");
    expect(zoneName("America/Argentina/Buenos_Aires")).toBe("Argentina / Buenos Aires");
  });
});

describe("deleting an account", () => {
  it("needs the exact words, in capitals", () => {
    expect(DELETE_PHRASE).toBe("DELETE MY ACCOUNT");
    expect(phraseMatches("DELETE MY ACCOUNT")).toBe(true);
    expect(phraseMatches("  DELETE MY ACCOUNT  ")).toBe(true);
    expect(phraseMatches("delete my account")).toBe(false);
    expect(phraseMatches("DELETE ACCOUNT")).toBe(false);
    expect(phraseMatches("")).toBe(false);
  });
});

describe("the round picture", () => {
  it("uses the first letters of the name", () => {
    expect(initials("Ada Obi", null)).toBe("AO");
    expect(initials("ada", null)).toBe("A");
    expect(initials("  Chioma  Ada Obi ", null)).toBe("CA");
  });
  it("falls back to the email, then to a question mark", () => {
    expect(initials(null, "tunde@example.com")).toBe("T");
    expect(initials("", null)).toBe("?");
  });
});

describe("the daily reminder time", () => {
  it("is a clock time between 8am and 9pm, the same window the server keeps to", () => {
    for (const ok of ["08:00", "19:30", "21:00"]) expect(reminderTimeOk(ok)).toBe(true);
    for (const bad of ["07:59", "21:01", "23:30", "00:15", "7pm", ""]) expect(reminderTimeOk(bad)).toBe(false);
  });
});

describe("what the person agreed to", () => {
  const words = { agreedTerms: (w: string) => `terms ${w}`, agreedPrivacy: (w: string) => `privacy ${w}` };
  const when = (iso: string | null) => iso ?? "";
  const rec = (purpose: string, granted = true, recorded = true) => ({ purpose, granted, recorded, at: `${purpose}-day` });

  it("shows nothing when there is no agreement on record (no bare 'not answered')", () => {
    expect(agreementLines([], words, when)).toEqual([]);
    expect(agreementLines([{ purpose: "TERMS", granted: false, recorded: false, at: null }, { purpose: "PRIVACY", granted: false, recorded: false, at: null }], words, when)).toEqual([]);
    expect(agreementLines([rec("MARKETING"), rec("AI_PROCESSING")], words, when)).toEqual([]);
  });

  it("shows only the terms line when only the terms are on record", () => {
    expect(agreementLines([rec("TERMS"), rec("PRIVACY", false, false)], words, when)).toEqual(["terms TERMS-day"]);
  });

  it("shows only the privacy line when only the privacy notice is on record", () => {
    expect(agreementLines([rec("PRIVACY")], words, when)).toEqual(["privacy PRIVACY-day"]);
  });

  it("shows both, terms first, when both are on record", () => {
    expect(agreementLines([rec("PRIVACY"), rec("TERMS")], words, when)).toEqual(["terms TERMS-day", "privacy PRIVACY-day"]);
  });

  it("does not show a line for an agreement that was said no to", () => {
    expect(agreementLines([rec("TERMS", false), rec("PRIVACY")], words, when)).toEqual(["privacy PRIVACY-day"]);
  });
});
