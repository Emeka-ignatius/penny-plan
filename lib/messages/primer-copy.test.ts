import { describe, expect, it } from "vitest";
import { notifyCopy } from "./notify-copy";
import { primerCopy } from "./primer-copy";
import { BLAME, JARGON } from "./rules";

const lines = (): string[] => {
  const n = primerCopy.notify;
  const i = primerCopy.install;
  return [
    primerCopy.close,
    n.title, n.body, n.all, n.important, n.importantHint, n.turningOn, n.doneTitle, n.doneAll, n.doneImportant, n.emailAlso, n.emailDone, n.done, n.gotIt,
    ...n.samples.flatMap((s) => [s.title, s.body, s.when]),
    i.title, i.body, i.install, i.installing, i.later, i.iosDone, ...i.iosSteps,
    ...Object.values(notifyCopy),
  ];
};

describe("full-screen ask wording", () => {
  it("never shows technical words or blames", () => {
    for (const line of lines()) {
      expect(line).not.toMatch(JARGON);
      expect(line).not.toMatch(BLAME);
    }
  });

  it("says plainly what the person gets, and that they stay in control", () => {
    expect(primerCopy.notify.body).toMatch(/remind you to log/i);
    expect(primerCopy.notify.doneAll).toMatch(/change what you get anytime in Settings/i);
  });

  it("explains the Android pop-up step in the words the phone uses", () => {
    expect(notifyCopy.androidTip).toMatch(/Pop on screen/);
  });

  it("gives an iPhone the three steps, in order", () => {
    expect(primerCopy.install.iosSteps).toHaveLength(3);
    expect(primerCopy.install.iosSteps[1]).toMatch(/Add to Home Screen/);
  });

  it("never suggests PennyPlan holds or moves money", () => {
    for (const line of lines()) expect(line).not.toMatch(/\b(deposit|withdraw|send money|fund your|balance in pennyplan)\b/i);
  });
});
