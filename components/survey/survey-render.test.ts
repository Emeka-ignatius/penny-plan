import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { surveyQuestions } from "@/lib/messages/survey-copy";
import { QuestionView, type MicView } from "./question-view";
import { ContactFields, Intro, Thanks } from "./survey-screens";

const noop = () => undefined;
const fields = { name: noop, email: noop, trap: noop };
const draw = (id: string, answers = {}) => {
  const q = surveyQuestions.find((x) => x.id === id)!;
  return renderToStaticMarkup(createElement(QuestionView, { q, answers, onChange: noop, onPick: noop }));
};

describe("every question draws", () => {
  it("shows all of the choices for each question", () => {
    for (const q of surveyQuestions) {
      const html = draw(q.id);
      if (q.kind === "single") for (const c of [...q.choices, ...(q.none ? [q.none] : [])]) expect(html).toContain(c.label.replace(/'/g, "&#x27;"));
      if (q.kind === "multi") for (const c of q.choices) expect(html).toContain(c.label);
    }
  });

  it("has five faces to pick on the ease question", () => {
    const html = draw("ease");
    expect((html.match(/role="radio"/g) ?? []).length).toBe(5);
    expect(html).toContain("Very hard");
    expect(html).toContain("Very easy");
  });

  it("shows what happened only while the WhatsApp answer is 'sometimes misunderstands me'", () => {
    expect(draw("whatsapp", { whatsapp: "great" })).not.toContain("What happened?");
    const html = draw("whatsapp", { whatsapp: "misunderstands", whatsappIssues: ["amount"] });
    expect(html).toContain("What happened?");
    expect(html).toContain("Wrong amount");
    expect(html).toContain("Saved a debt as a spend");
  });

  it("marks the picked choice and the ticked chips", () => {
    expect(draw("logHow", { logHow: "voice_note" })).toMatch(/aria-pressed="true"[^>]*>[\s\S]*Voice note/);
    expect(draw("features", { features: ["budgets", "debts"] }).match(/aria-pressed="true"/g)).toHaveLength(2);
  });

  describe("tap to talk", () => {
    const wish = (mic?: MicView) => {
      const q = surveyQuestions.find((x) => x.id === "wish")!;
      return renderToStaticMarkup(createElement(QuestionView, { q, answers: {}, onChange: noop, onPick: noop, mic }));
    };
    const mic = (over: Partial<MicView> = {}): MicView => ({ supported: true, listening: false, problem: null, onToggle: noop, ...over });

    it("shows the microphone when the browser can listen", () => {
      const html = wish(mic());
      expect(html).toContain("Tap to talk");
      expect(html).toContain('aria-pressed="false"');
      expect(html).toContain("never a recording");
    });

    it("shows no microphone when the browser cannot, or when none is given", () => {
      expect(wish(mic({ supported: false }))).not.toContain("Tap to talk");
      expect(wish()).not.toContain("Tap to talk");
    });

    it("says in words that it is listening, and how to stop", () => {
      const html = wish(mic({ listening: true }));
      expect(html).toContain('aria-pressed="true"');
      expect(html).toContain("Listening... tap to stop");
    });

    it("says kindly what went wrong, and that typing still works", () => {
      expect(wish(mic({ problem: "blocked" }))).toContain("microphone is blocked");
      expect(wish(mic({ problem: "nothing" }))).toContain("didn&#x27;t catch that");
      expect(wish(mic({ problem: "offline" }))).toContain("You can type instead");
    });
  });

  it("offers sparks for the wish, and keeps what was typed", () => {
    const html = draw("wish", { wish: "ajo for my family" });
    expect(html).toContain("ajo for my family");
    expect(html).toContain("+ Savings goals");
  });
});

describe("the opening and closing screens", () => {
  it("opens with what this is and how long it takes", () => {
    const html = renderToStaticMarkup(createElement(Intro, { onStart: noop, onLater: noop, onClose: noop }));
    expect(html).toContain("Help shape PennyPlan");
    expect(html).toContain("About 2 minutes");
    expect(html).toContain("7 quick taps");
    expect(html).toContain("Maybe later");
  });

  it("thanks the person, and offers the founder's WhatsApp only when a number is set", () => {
    const without = renderToStaticMarkup(createElement(Thanks, { sendFailed: false, onRetry: noop, founderNumber: undefined }));
    expect(without).toContain("You just shaped PennyPlan");
    expect(without).not.toContain("Chat on WhatsApp");
    const withNumber = renderToStaticMarkup(createElement(Thanks, { sendFailed: false, onRetry: noop, founderNumber: "2348012345678" }));
    expect(withNumber).toContain("Chat on WhatsApp");
    expect(withNumber).toContain("https://wa.me/2348012345678");
  });

  it("invites someone with no account to log a first expense, which is where sign-up happens", () => {
    const href = "/sign-in?next=%2Fapp%3Fsheet%3Dadd&email=ada%40example.com";
    const html = renderToStaticMarkup(createElement(Thanks, { sendFailed: false, onRetry: noop, founderNumber: "2348012345678", firstExpenseHref: href, homeHref: "/" }));
    expect(html).toContain("Want to log your first expense?");
    expect(html).toContain("Log my first expense");
    expect(html).toContain(`href="${href.replace(/&/g, "&amp;")}"`);
    expect(html).toContain("Back to PennyPlan");
    expect(html).toContain("Chat on WhatsApp"); // still there, as a second door
  });

  it("does not talk about an account to someone who already has one", () => {
    const html = renderToStaticMarkup(createElement(Thanks, { sendFailed: false, onRetry: noop, founderNumber: undefined }));
    expect(html).not.toContain("first expense");
    expect(html).toContain("Back to Home");
  });

  it("asks a visitor for a name and email, both optional, and keeps what they typed", () => {
    const html = renderToStaticMarkup(createElement(ContactFields, { formId: "f", values: { name: "Ada", email: "ada@example.com", trap: "" }, onChange: fields, onSubmit: noop, problem: false }));
    expect(html).toContain("Your name");
    expect(html).toContain("Your email");
    expect(html).toContain('value="Ada"');
    expect(html).toContain('value="ada@example.com"');
    expect(html).not.toContain("required");
    expect(html).not.toContain("doesn&#x27;t look complete");
  });

  it("hides the bot trap from people and from screen readers", () => {
    const html = renderToStaticMarkup(createElement(ContactFields, { formId: "f", values: { name: "", email: "", trap: "" }, onChange: fields, onSubmit: noop, problem: false }));
    const trap = html.slice(html.indexOf('aria-hidden="true"'));
    expect(trap).toContain('name="website"');
    expect(trap).toContain('tabindex="-1"'); // the keyboard never lands on it
    expect(trap).toContain("-left-[9999px]"); // and it is off the screen
  });

  it("says kindly, and only when asked, that an email does not look complete", () => {
    const html = renderToStaticMarkup(createElement(ContactFields, { formId: "f", values: { name: "", email: "ada@", trap: "" }, onChange: fields, onSubmit: noop, problem: true }));
    expect(html).toContain('role="alert"');
    expect(html).toContain("Check it, or skip this step");
  });

  it("says calmly, with a retry, when the answers have not reached us", () => {
    const html = renderToStaticMarkup(createElement(Thanks, { sendFailed: true, onRetry: noop, founderNumber: undefined }));
    expect(html).toContain("kept on this phone");
    expect(html).toContain("Try again");
  });
});
