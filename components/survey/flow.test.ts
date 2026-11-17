import { describe, expect, it } from "vitest";
import { surveyCopy, surveyQuestions } from "@/lib/messages/survey-copy";
import { answeredCount, cleanSource, clearDraft, firstExpenseHref, founderLink, isAnswered, isEmail, loadDraft, loadGuest, movesOnByItself, reaction, resumeAt, saveDraft, saveGuest, showSurveyCard, toSend, toggle, withSpark } from "./flow";

const q = (id: string) => surveyQuestions.find((x) => x.id === id)!;

describe("what counts as an answer", () => {
  it("is false for nothing, empty text and an empty list", () => {
    expect(isAnswered(q("logHow"), {})).toBe(false);
    expect(isAnswered(q("wish"), { wish: "   " })).toBe(false);
    expect(isAnswered(q("features"), { features: [] })).toBe(false);
  });
  it("is true for a pick, a score, some text and a ticked chip", () => {
    expect(isAnswered(q("logHow"), { logHow: "in_app" })).toBe(true);
    expect(isAnswered(q("ease"), { ease: 3 })).toBe(true);
    expect(isAnswered(q("wish"), { wish: "ajo" })).toBe(true);
    expect(isAnswered(q("features"), { features: ["debts"] })).toBe(true);
  });
  it("counts, and picks up at the first question left", () => {
    expect(answeredCount({ logHow: "in_app", ease: 4 })).toBe(2);
    expect(resumeAt({})).toBe(0);
    expect(resumeAt({ logHow: "in_app", ease: 4 })).toBe(2);
    expect(resumeAt({ logHow: "in_app", ease: 4, features: ["debts"], whatsapp: "great", seeMoney: "a_lot", wish: "x", disappointed: "very" })).toBe(0);
  });
});

describe("moving on", () => {
  it("single picks move on alone, except WhatsApp while there is a follow-up", () => {
    expect(movesOnByItself(q("logHow"), { logHow: "in_app" })).toBe(true);
    expect(movesOnByItself(q("whatsapp"), { whatsapp: "great" })).toBe(true);
    expect(movesOnByItself(q("whatsapp"), { whatsapp: "misunderstands" })).toBe(false);
    expect(movesOnByItself(q("ease"), { ease: 4 })).toBe(false);
    expect(movesOnByItself(q("features"), { features: ["debts"] })).toBe(false);
  });
});

describe("Penny's reply", () => {
  it("answers each pick, each face and a ticked list", () => {
    expect(reaction(q("logHow"), { logHow: "whatsapp_text" })).toBe("Typing is fast, I like it.");
    expect(reaction(q("logHow"), { logHow: "not_yet" })).toContain("No wahala");
    expect(reaction(q("ease"), { ease: 4 })).toBe("Nice. What would make it a 5?");
    expect(reaction(q("features"), { features: ["budgets"] })).toBe("Good picks.");
    expect(reaction(q("seeMoney"), { seeMoney: "a_lot" })).toBe("That's the whole point. Happy to hear.");
  });
  it("says nothing before an answer, or where there is nothing to say", () => {
    expect(reaction(q("logHow"), {})).toBeNull();
    expect(reaction(q("whatsapp"), { whatsapp: "misunderstands" })).toBeNull();
    expect(reaction(q("wish"), { wish: "x" })).toBeNull();
  });
});

describe("small helpers", () => {
  it("toggles a chip on and off", () => {
    expect(toggle(undefined, "a")).toEqual(["a"]);
    expect(toggle(["a", "b"], "a")).toEqual(["b"]);
  });
  it("adds a spark once, on its own line", () => {
    expect(withSpark(undefined, "Ajo records")).toBe("Ajo records");
    expect(withSpark("Reminders", "Ajo records")).toBe("Reminders\nAjo records");
    expect(withSpark("I want ajo records please", "Ajo records")).toBe("I want ajo records please");
  });
  it("sends the WhatsApp follow-up only while it applies", () => {
    expect(toSend({ whatsapp: "great", whatsappIssues: ["slow"], whatsappNote: "x" })).toEqual({ whatsapp: "great" });
    expect(toSend({ whatsapp: "misunderstands", whatsappIssues: ["slow"] })).toEqual({ whatsapp: "misunderstands", whatsappIssues: ["slow"] });
  });
});

describe("what is kept on this phone", () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  };
  it("keeps a draft and clears it", () => {
    const s = memory();
    saveDraft(s, { ease: 4 });
    expect(loadDraft(s)).toEqual({ ease: 4 });
    clearDraft(s);
    expect(loadDraft(s)).toEqual({});
  });
  it("never breaks on junk or blocked storage", () => {
    const s = memory();
    s.setItem("pp-survey-draft", "[1,2]");
    expect(loadDraft(s)).toEqual({});
    s.setItem("pp-survey-draft", "{not json");
    expect(loadDraft(s)).toEqual({});
    const no = () => {
      throw new Error("blocked");
    };
    const blocked = { getItem: no, setItem: no, removeItem: no };
    expect(loadDraft(blocked)).toEqual({});
    expect(() => saveDraft(blocked, {})).not.toThrow();
    expect(() => clearDraft(blocked)).not.toThrow();
  });
});

describe("the card on Home", () => {
  it("waits for the answer, for some use, and respects a hidden card and a finished survey", () => {
    expect(showSurveyCard({ status: undefined, entries: 20, hidden: false })).toBe(false);
    expect(showSurveyCard({ status: "none", entries: 4, hidden: false })).toBe(false);
    expect(showSurveyCard({ status: "none", entries: 5, hidden: false })).toBe(true);
    expect(showSurveyCard({ status: "started", entries: 9, hidden: false })).toBe(true);
    expect(showSurveyCard({ status: "none", entries: 9, hidden: true })).toBe(false);
    expect(showSurveyCard({ status: "done", entries: 9, hidden: false })).toBe(false);
  });
});

describe("the founder's WhatsApp", () => {
  it("builds a chat link from a number, however it was typed", () => {
    expect(founderLink("+234 801 234 5678")).toBe(`https://wa.me/2348012345678?text=${encodeURIComponent(surveyCopy.founderMessage)}`);
  });
  it("has no link when no number is set", () => {
    expect(founderLink(undefined)).toBeNull();
    expect(founderLink("")).toBeNull();
    expect(founderLink("12")).toBeNull();
  });
});

describe("someone with no account", () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  };

  it("keeps a visitor's draft apart from a signed-in person's", () => {
    const s = memory();
    saveDraft(s, { ease: 2 }, "guest");
    saveDraft(s, { ease: 5 }, "member");
    expect(loadDraft(s, "guest")).toEqual({ ease: 2 });
    expect(loadDraft(s, "member")).toEqual({ ease: 5 });
    clearDraft(s, "guest");
    expect(loadDraft(s, "guest")).toEqual({});
    expect(loadDraft(s, "member")).toEqual({ ease: 5 });
  });

  it("remembers the id, the details and whether they finished, and shrugs off junk", () => {
    const s = memory();
    saveGuest(s, { guestId: "abc", email: "ada@example.com", done: true });
    expect(loadGuest(s)).toEqual({ guestId: "abc", email: "ada@example.com", done: true });
    s.setItem("pp-survey-guest", "nonsense");
    expect(loadGuest(s)).toEqual({});
  });

  it("only believes a plausible email", () => {
    expect(isEmail("ada@example.com")).toBe(true);
    expect(isEmail(" ada@example.com ")).toBe(true);
    expect(isEmail("ada@example")).toBe(false);
    expect(isEmail("ada example.com")).toBe(false);
    expect(isEmail("")).toBe(false);
  });

  it("sends them to sign-up and a first expense, with their email filled in only when it is a real one", () => {
    expect(firstExpenseHref("ada@example.com")).toBe(`/sign-in?next=${encodeURIComponent("/app?sheet=add")}&email=ada%40example.com`);
    expect(firstExpenseHref("nonsense")).toBe(`/sign-in?next=${encodeURIComponent("/app?sheet=add")}`);
    expect(firstExpenseHref(undefined)).toBe(`/sign-in?next=${encodeURIComponent("/app?sheet=add")}`);
  });

  it("keeps a short plain source from the link and drops anything else", () => {
    expect(cleanSource("tiktok")).toBe("tiktok");
    expect(cleanSource("ig_bio-2")).toBe("ig_bio-2");
    expect(cleanSource("tik tok")).toBeUndefined();
    expect(cleanSource("<script>")).toBeUndefined();
    expect(cleanSource("a".repeat(31))).toBeUndefined();
    expect(cleanSource(undefined)).toBeUndefined();
  });
});

describe("Penny's line on the features question", () => {
  const features = (n: number) => ({ features: ["budgets", "safe_to_spend", "whatsapp", "voice_notes", "receipts", "debts"].slice(0, n) as never });
  it("reassures before anything is ticked", () => {
    expect(reaction(q("features"), {})).toBe("Tap the ones you use. No wrong answers.");
    expect(reaction(q("features"), { features: [] })).toBe("Tap the ones you use. No wrong answers.");
  });
  it("says good picks for one to three, and that they use plenty for more than three", () => {
    expect(reaction(q("features"), features(1))).toBe("Good picks.");
    expect(reaction(q("features"), features(3))).toBe("Good picks.");
    expect(reaction(q("features"), features(4))).toBe("You use plenty. Love it.");
    expect(reaction(q("features"), features(6))).toBe("You use plenty. Love it.");
  });
  it("goes back to the first line when everything is unticked again", () => {
    expect(reaction(q("features"), features(0))).toBe("Tap the ones you use. No wrong answers.");
  });
});
