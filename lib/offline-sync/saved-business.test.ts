import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { PennyPlanDb } from "./db";
import { bindOwner, clearLocalData, switchOwner } from "./owner";
import { saveBusiness, savedBusiness } from "./saved-business";

let db: PennyPlanDb;
let n = 0;
beforeEach(async () => {
  db = new PennyPlanDb(`saved-business-${++n}-${Math.random()}`);
  await db.open();
});

const ikes = { name: "Ike's Kitchen", startedOn: "2026-09-01", openingCashKobo: 5_000_000, paused: false };

describe("the business the phone remembers", () => {
  it("knows nothing until it is told, then remembers a business, or that there is none", async () => {
    expect(await savedBusiness(db)).toBeNull();
    await saveBusiness(db, "ada", ikes);
    expect(await savedBusiness(db)).toEqual({ business: ikes });
    await saveBusiness(db, "ada", null);
    expect(await savedBusiness(db)).toEqual({ business: null });
  });

  it("keeps a turned-off business as turned off", async () => {
    await saveBusiness(db, "ada", { ...ikes, paused: true, openingCashKobo: null });
    expect(await savedBusiness(db)).toEqual({ business: { ...ikes, paused: true, openingCashKobo: null } });
  });

  it("never writes another person's business onto this phone", async () => {
    await bindOwner(db, "ada");
    await saveBusiness(db, "tunde", ikes);
    expect(await savedBusiness(db)).toBeNull();
  });

  it("goes when the phone is cleared, and when a different person takes the phone over", async () => {
    await saveBusiness(db, "ada", ikes);
    await clearLocalData(db);
    expect(await savedBusiness(db)).toBeNull();

    await saveBusiness(db, "ada", ikes);
    expect(await switchOwner(db, "tunde")).toBe("ok");
    expect(await savedBusiness(db)).toBeNull(); // Tunde never sees Ada's business, even with no signal
  });

  it("remembers what the business sells, and reads an older row (or an unknown answer) as not said", async () => {
    await saveBusiness(db, "ada", { ...ikes, sells: "FOOD" });
    expect(await savedBusiness(db)).toEqual({ business: { ...ikes, sells: "FOOD" } });
    await db.meta.put({ key: "business", value: JSON.stringify({ business: { ...ikes, sells: "CARS" } }) });
    expect(await savedBusiness(db)).toEqual({ business: ikes });
  });

  it("reads a damaged row as 'not told yet'", async () => {
    await db.meta.put({ key: "business", value: "{oops" });
    expect(await savedBusiness(db)).toBeNull();
    await db.meta.put({ key: "business", value: JSON.stringify({ business: { name: 7 } }) });
    expect(await savedBusiness(db)).toBeNull();
  });
});
