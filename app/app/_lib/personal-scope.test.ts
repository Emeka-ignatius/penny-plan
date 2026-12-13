import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { FROM_MY_BUSINESS_CATEGORY_ID, pairedEntryId } from "@/lib/business/business-fields";
import { homeCopy } from "@/lib/messages/copy";
import { PennyPlanDb, type ServerEntry } from "@/lib/offline-sync/db";
import { createEntry, recentEntries } from "@/lib/offline-sync/outbox";
import { pullChanges } from "@/lib/offline-sync/pull";
import { formatNaira } from "@/lib/money";
import { applyFilters, groupByDay, summarise, type Filters } from "../activity/_lib/filters";
import { answer, understand, type CategoryRef } from "../insights/_lib/ask";

/**
 * Business mode, spec test 11 (the phone side): a diary with personal and business entries on the SAME days shows only the personal
 * ones on every personal screen. Each personal screen reads the phone through `recentEntries(..., "personal")`; these tests run what
 * those screens run over a mixed diary, so a business sale or cost can never change a personal number.
 */
const NOW = new Date(2026, 9, 17, 15, 0, 0); // Saturday 17 Oct 2026
const today = (hour: number) => new Date(2026, 9, 17, hour, 0, 0).toISOString();
const categories: CategoryRef[] = [{ id: "cat_food", name: "Food", kind: "EXPENSE", parentId: null }];

let db: PennyPlanDb;
let n = 0;
let ids: { food: string; sale: string; cost: string; draw: string; twin: string };

beforeEach(async () => {
  db = new PennyPlanDb(`scope-${++n}-${Math.random()}`);
  await db.open();
  const food = await createEntry(db, { type: "EXPENSE", amountKobo: 500_000, categoryId: "cat_food", occurredAt: today(8) });
  const sale = await createEntry(db, { type: "INCOME", amountKobo: 900_000, businessKind: "SALE", occurredAt: today(9) });
  const cost = await createEntry(db, { type: "EXPENSE", amountKobo: 300_000, businessKind: "COST", businessCategory: "STOCK", occurredAt: today(10) });
  const draw = await createEntry(db, { type: "EXPENSE", amountKobo: 200_000, businessKind: "OWNER_DRAW", occurredAt: today(11) });
  // The server then makes the personal side of the withdrawal, and the phone pulls it.
  const twin = pairedEntryId(draw.id);
  const at = today(11);
  await pullChanges(db, async () => ({
    items: [{ id: twin, type: "INCOME", amountKobo: 200_000, categoryId: FROM_MY_BUSINESS_CATEGORY_ID, accountId: null, occurredAt: at, note: null, counterparty: null, debtId: null, businessKind: null, businessCategory: null, source: "MANUAL", confidence: null, clientUpdatedAt: new Date(Date.now() + 60_000).toISOString(), updatedAt: new Date(Date.now() + 60_000).toISOString(), deletedAt: null } as unknown as ServerEntry],
    nextCursor: null,
  }));
  ids = { food: food.id, sale: sale.id, cost: cost.id, draw: draw.id, twin };
});

const filters: Filters = { period: "ALL", type: "ALL", categoryId: null, query: "" } as unknown as Filters;

describe("a diary with personal and business entries on the same day", () => {
  it("lists only the personal entries, and the personal side of the withdrawal, for a personal screen", async () => {
    expect((await recentEntries(db, 1000, "personal")).map((e) => e.id).sort()).toEqual([ids.food, ids.twin].sort());
    expect((await recentEntries(db, 1000)).map((e) => e.id).sort()).toEqual([ids.food, ids.twin].sort()); // the default is personal too
  });

  it("lists only the business entries for a business screen, and everything only when asked for all", async () => {
    expect((await recentEntries(db, 1000, "business")).map((e) => e.id).sort()).toEqual([ids.sale, ids.cost, ids.draw].sort());
    expect(await recentEntries(db, 1000, "all")).toHaveLength(5);
  });

  it("the limit counts personal entries only, so business entries never push personal ones off Home", async () => {
    for (let i = 0; i < 40; i++) await createEntry(db, { type: "INCOME", amountKobo: 1_000 + i, businessKind: "SALE", occurredAt: today(12) });
    const home = await recentEntries(db, 30, "personal");
    expect(home.map((e) => e.id).sort()).toEqual([ids.food, ids.twin].sort());
  });

  it("Activity's totals and day groups count only personal money, with the withdrawal as money received", async () => {
    const personal = await recentEntries(db, 1000, "personal");
    const shown = applyFilters(personal, filters, () => null, NOW);
    expect(summarise(shown)).toMatchObject({ spentKobo: 500_000, receivedKobo: 200_000 });
    expect(groupByDay(shown, NOW).flatMap((g) => g.rows).map((e) => e.id).sort()).toEqual([ids.food, ids.twin].sort());
  });

  it("Ask Penny answers from personal entries only", async () => {
    const copy = homeCopy("EN");
    const ask = (entries: Parameters<typeof answer>[1]["entries"]) => answer(understand("how much did I spend this week", categories), { entries, categories, copy, now: NOW }).text;
    const personal = await recentEntries(db, 1000, "personal");
    expect(ask(personal)).toContain(formatNaira(500_000));
    expect(ask(personal)).not.toContain(formatNaira(1_000_000));
    // the same question over everything WOULD include business spending: this is what the scope keeps out
    expect(ask(await recentEntries(db, 1000, "all"))).toContain(formatNaira(1_000_000));
  });

  it("a business entry never looks like a personal one: nothing business has a personal category or a debt", async () => {
    for (const e of await recentEntries(db, 1000, "business")) expect([e.categoryId, e.debtId ?? null]).toEqual([null, null]);
  });
});
