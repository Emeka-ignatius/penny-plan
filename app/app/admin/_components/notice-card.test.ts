import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminNotice } from "@/lib/queries/admin";
import { ApiProblem } from "@/lib/query/api";
import { longDate, noticeDays, noticeProblem } from "../_lib/notice";
import { NoticeView, type NoticeViewProps } from "./notice-card";

const noop = () => undefined;
const notice: AdminNotice = { key: "legal-2027-02-01", subject: "We're updating", preview: "Hello,", effectiveOn: "2027-02-01", state: "NOT_SENT", blocked: null, recipients: 120, sent: 0, failed: 0, withoutEmail: 0, perDay: 50 };
const draw = (over: Partial<AdminNotice> = {}, more: Partial<NoticeViewProps> = {}) =>
  renderToStaticMarkup(createElement(NoticeView, { notice: { ...notice, ...over }, confirming: false, busy: null, message: null, onTest: noop, onAsk: noop, onCancel: noop, onSend: noop, onStop: noop, ...more }));

describe("the notice to everyone", () => {
  it("shows the words, the date and the count before anything is sent, with no send until confirmed", () => {
    const html = draw();
    expect(html).toContain("Hello,");
    expect(html).toContain("1 February 2027");
    expect(html).toContain("Ready to send to 120 people.");
    expect(html).toContain("Send to everyone");
    expect(html).toContain("Send me a test");
    expect(html).not.toContain("Yes, email");
  });

  it("asks once more, saying how many and how long, before it sends", () => {
    const html = draw({}, { confirming: true });
    expect(html).toContain("Yes, email 120 people");
    expect(html).toContain("about 3 days");
    expect(html).toContain("Not yet");
  });

  it("offers Stop while it is going, and no second send", () => {
    const html = draw({ state: "SENDING", sent: 50 });
    expect(html).toContain("Sending: 50 of 120 so far.");
    expect(html).toContain("Stop sending");
    expect(html).not.toContain("Send to everyone");
  });

  it("offers to carry on after a stop", () => {
    expect(draw({ state: "STOPPED", sent: 50 })).toContain("Carry on sending");
  });

  it("has nothing left to press once it has gone", () => {
    const html = draw({ state: "SENT", sent: 118, failed: 2, withoutEmail: 1 });
    expect(html).toContain("Done. Sent to 118 people.");
    expect(html).toContain("2 addresses could not be reached.");
    expect(html).not.toContain("<button");
  });

  it("says why it cannot be sent, and does not offer to", () => {
    const off = draw({ blocked: "EMAIL_OFF" });
    expect(off).toContain("set up on the server");
    expect(off).not.toContain("<button");
    const late = draw({ blocked: "TOO_LATE" });
    expect(late).toContain("30 days");
    expect(late).not.toContain("Send to everyone");
    expect(late).toContain("Send me a test");
  });
});

describe("helpers", () => {
  it("writes the date and estimates the days", () => {
    expect(longDate("2027-02-01")).toBe("1 February 2027");
    expect(noticeDays(120, 50)).toBe(3);
    expect(noticeDays(0, 50)).toBe(1);
  });

  it("passes on the server's reason, and otherwise says to check the numbers", () => {
    expect(noticeProblem(new ApiProblem({ status: 409, message: "Already sent." }))).toBe("Already sent.");
    expect(noticeProblem(new ApiProblem({ status: 0, offline: true }))).toContain("Check the numbers");
  });
});

describe("the documents", () => {
  // The email from the API names this day; the two pages it links to must say the same one.
  it.each(["PennyPlan Privacy Policy.md", "PennyPlan Terms of Service.md"])("%s takes effect on the day the notice says", (file) => {
    expect(readFileSync(`docs/v2/${file}`, "utf8")).toContain(`**Effective date:** ${longDate(notice.effectiveOn)}`);
  });
});
