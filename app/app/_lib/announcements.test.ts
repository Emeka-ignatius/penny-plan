import { describe, expect, it } from "vitest";
import { announcementMemory, showAnnouncement } from "./announcements";

const ok = { signedIn: true, settled: true, busy: false, hasDebts: false, seen: false };
const memoryStore = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};

describe("the 'Clear my debts is new' pop-up", () => {
  it("shows to someone settled in with no debts who has not seen it", () => {
    expect(showAnnouncement(ok)).toBe(true);
  });
  it.each([
    ["not signed in", { signedIn: false }],
    ["still setting up or touring", { settled: false }],
    ["another sheet is open", { busy: true }],
    ["already keeps debts", { hasDebts: true }],
    ["has seen it", { seen: true }],
  ])("stays away when the person is %s", (_label, over) => {
    expect(showAnnouncement({ ...ok, ...over })).toBe(false);
  });
  it("is shown once per account: seen for one person is not seen for another", () => {
    const store = memoryStore();
    expect(announcementMemory("debts", "u1").hidden(store)).toBe(false);
    announcementMemory("debts", "u1").finish(store);
    expect(announcementMemory("debts", "u1").hidden(store)).toBe(true);
    expect(announcementMemory("debts", "u2").hidden(store)).toBe(false);
  });
});
