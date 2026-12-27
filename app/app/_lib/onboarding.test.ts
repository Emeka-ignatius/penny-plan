import { describe, expect, it } from "vitest";
import { CHANNELS, channelsToCreate, customChannel, isCustom, isPicked, needsOnboarding, stepState, withChannel, withoutChannel } from "./onboarding";

const opay = CHANNELS.find((c) => c.name === "OPay")!;
const cash = CHANNELS.find((c) => c.name === "Cash")!;

describe("channels", () => {
  it("offers wallets, banks and off-the-app places, each with the right kind of account", () => {
    expect(CHANNELS.filter((c) => c.group === "WALLET").every((c) => c.type === "WALLET")).toBe(true);
    expect(CHANNELS.filter((c) => c.group === "BANK").every((c) => c.type === "BANK")).toBe(true);
    expect(CHANNELS.find((c) => c.name === "Cash")?.type).toBe("CASH");
    expect(CHANNELS.find((c) => c.name === "Ajo")).toMatchObject({ type: "AJO", label: "Ajo / Esusu" });
  });

  it("has no duplicate names", () => {
    expect(new Set(CHANNELS.map((c) => c.name.toLowerCase())).size).toBe(CHANNELS.length);
  });

  it("never offers anything that sounds like PennyPlan holding money", () => {
    for (const c of CHANNELS) expect(c.label).not.toMatch(/balance|fund|deposit|savings/i);
  });
});

describe("picking", () => {
  it("adds and removes, ignoring case and spaces", () => {
    let picked = withChannel([], opay);
    picked = withChannel(picked, { ...opay, name: " opay " });
    expect(picked).toHaveLength(1);
    expect(isPicked(picked, "OPAY")).toBe(true);
    expect(withoutChannel(picked, "opay")).toEqual([]);
  });
});

describe("customChannel", () => {
  it("tidies a typed name and files it as 'other' off the app", () => {
    expect(customChannel("  Fidelity   Bank ")).toMatchObject({ name: "Fidelity Bank", type: "OTHER", group: "OFF" });
  });

  it("files a name by the section it was typed in, so a bank is saved as a bank", () => {
    expect(customChannel("Globus Bank", "BANK")).toMatchObject({ name: "Globus Bank", type: "BANK", group: "BANK" });
    expect(customChannel("Paga", "WALLET")).toMatchObject({ name: "Paga", type: "WALLET", group: "WALLET" });
    expect(customChannel("Thrift club", "OFF")).toMatchObject({ type: "OTHER" });
  });

  it("uses our own entry, with its right kind, when they type one we already list", () => {
    expect(customChannel("gtbank", "WALLET")).toBe(CHANNELS.find((c) => c.name === "GTBank"));
    expect(customChannel("Ajo / Esusu", "BANK")).toBe(CHANNELS.find((c) => c.name === "Ajo"));
  });

  it("tells their own channels from ours", () => {
    expect(isCustom(customChannel("Globus Bank", "BANK")!)).toBe(true);
    expect(isCustom(CHANNELS[0])).toBe(false);
  });
  it("refuses names that are too short or too long", () => {
    expect(customChannel("a")).toBeNull();
    expect(customChannel("   ")).toBeNull();
    expect(customChannel("x".repeat(41))).toBeNull();
  });
});

describe("channelsToCreate", () => {
  it("skips accounts the person already has, so a retry never duplicates", () => {
    expect(channelsToCreate([opay, cash], [{ name: "cash" }])).toEqual([opay]);
    expect(channelsToCreate([opay, cash], [])).toEqual([opay, cash]);
    expect(channelsToCreate([opay], [{ name: "OPay" }])).toEqual([]);
  });
});

describe("needsOnboarding", () => {
  it("is true only once we know who they are and they have not said how money comes in", () => {
    expect(needsOnboarding(undefined)).toBe(false);
    expect(needsOnboarding(null)).toBe(false);
    expect(needsOnboarding({ incomePattern: null })).toBe(true);
    expect(needsOnboarding({ incomePattern: "DAILY" })).toBe(false);
    // a business-only person is never asked how money comes in: the server's stamp is what finishes them
    expect(needsOnboarding({ incomePattern: null, onboardedAt: null })).toBe(true);
    expect(needsOnboarding({ incomePattern: null, onboardedAt: "2026-12-13T10:00:00.000Z" })).toBe(false);
  });
});

describe("stepState", () => {
  it("marks the steps before the current one done, the current one active, the rest pending", () => {
    expect([0, 1, 2, 3].map((i) => stepState(i, 1))).toEqual(["active", "pending", "pending", "pending"]);
    expect([0, 1, 2, 3].map((i) => stepState(i, 3))).toEqual(["done", "done", "active", "pending"]);
    expect([0, 1, 2, 3].map((i) => stepState(i, 4))).toEqual(["done", "done", "done", "active"]);
  });
});
