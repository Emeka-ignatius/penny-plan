import { describe, expect, it, vi } from "vitest";
import { canQueueBusinessEntry, capitalEntry, finishBusinessSetup, type BusinessSetupSteps } from "./business-setup";

const now = new Date(2026, 11, 13, 14, 30);
const capital = capitalEntry(100_000_00, "2026-12-13", now);

function steps(over: Partial<BusinessSetupSteps> = {}) {
  const done: string[] = [];
  const s: BusinessSetupSteps = {
    online: true,
    exists: false,
    create: vi.fn(async () => void done.push("create")),
    capital,
    queue: vi.fn(async () => void done.push("queue")),
    stamp: vi.fn(async () => void done.push("stamp")),
    ...over,
  };
  return { s, done };
}

describe("no business entry before the business exists", () => {
  it("does nothing at all with no signal", async () => {
    const t = steps({ online: false });
    expect(await finishBusinessSetup(t.s)).toBe("offline");
    expect(t.done).toEqual([]);
  });
  it("queues nothing when the business could not be made", async () => {
    const t = steps({ create: vi.fn(async () => Promise.reject(new Error("no"))) });
    await expect(finishBusinessSetup(t.s)).rejects.toThrow();
    expect(t.s.queue).not.toHaveBeenCalled();
    expect(t.s.stamp).not.toHaveBeenCalled();
  });
  it("makes the business, then the capital entry, then the mark", async () => {
    const t = steps();
    expect(await finishBusinessSetup(t.s)).toBe("done");
    expect(t.done).toEqual(["create", "queue", "stamp"]);
  });
  it("does not make it twice, and queues nothing when no money was entered", async () => {
    const t = steps({ exists: true, capital: null, stamp: null });
    await finishBusinessSetup(t.s);
    expect(t.done).toEqual([]);
  });
  it("only a confirmed business lets an entry be queued", () => {
    expect(canQueueBusinessEntry(undefined)).toBe(false);
    expect(canQueueBusinessEntry({ business: null })).toBe(false);
    expect(canQueueBusinessEntry({ business: { id: "biz" } })).toBe(true);
  });
});

describe("money put in to start", () => {
  it("is capital, money in, never a sale", () => {
    expect(capital).toMatchObject({ type: "INCOME", businessKind: "CAPITAL_IN", businessCategory: null, amountKobo: 10_000_000 });
  });
  it("is dated the start day, and never in the future", () => {
    expect(new Date(capital.occurredAt as string).getTime()).toBe(now.getTime());
    const earlier = new Date(capitalEntry(100, "2026-11-01", now).occurredAt as string);
    expect([earlier.getFullYear(), earlier.getMonth(), earlier.getDate()]).toEqual([2026, 10, 1]);
  });
});
