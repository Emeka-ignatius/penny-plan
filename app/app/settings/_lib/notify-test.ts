import { notifyTestCopy as copy } from "@/lib/messages/notify-test-copy";

/** What the API answered to "send me a test". */
export interface TestAnswer {
  push: "sent" | "no_phone" | "not_set_up" | "gone" | "failed";
  email: "sent" | "no_email" | "not_set_up" | "failed";
  phones: number;
}

export interface TestRow {
  channel: "push" | "email";
  /** worked (a tick) or needs something (a warning) */
  ok: boolean;
  text: string;
}

/** One plain line per channel: did it work, and if not, what to do. */
export function describeTest(answer: TestAnswer, address: string | null): TestRow[] {
  return [
    { channel: "push", ok: answer.push === "sent", text: copy.push[answer.push] },
    { channel: "email", ok: answer.email === "sent", text: answer.email === "sent" ? copy.email.sent(address) : copy.email[answer.email] },
  ];
}
