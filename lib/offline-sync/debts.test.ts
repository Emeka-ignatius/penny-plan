import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { DEBT_REPAYMENT_CATEGORY_ID } from "@/lib/debts/constants";
import { PennyPlanDb, type ServerDebt } from "./db";
import {
  addIncrease,
  createDebt,
  DebtInputError,
  deleteDebt,
  editDebt,
  forgiveDebt,
  listDebts,
  localDay,
  markCelebrated,
  MAX_DEBTS,
  overpaidBy,
  recordRepayment,
  reopenDebt,
  restoreIncrease,
  sortOpenDebts,
  undoIncrease,
} from "./debts";
import { mergeServerDebts, snapshotSynced } from "./debts-server";
import { MAX_AMOUNT_KOBO, createEntry, editEntry, hasUnsynced, outboxCounts, removeEntry, restoreEntry } from "./outbox";
import { bindOwner, clearLocalData } from "./owner";

let db: PennyPlanDb;
let n = 0;
beforeEach(async () => {
  db = new PennyPlanDb(`debts-${++n}-${Math.random()}`);
  await db.open();
});

const owe = (personName = "Tunde", initialKobo = 5_000_000, rest: Record<string, unknown> = {}) => createDebt(db, { personName, initialKobo, ...rest });
const view = async (id: string) => (await listDebts(db)).find((v) => v.debt.id === id)!;

describe("adding a debt", () => {
  it("is saved on the phone and queued for the server in one step, with no signal", async () => {
    const d = await owe("  Mama Nkechi shop ", 5_000_000, { dueOn: "2026-12-01", note: "  generator  " });
    expect(d).toMatchObject({ personName: "Mama Nkechi shop", initialKobo: 5_000_000, dueOn: "2026-12-01", note: "generator", direction: "I_OWE", synced: false, deleted: false });
    const queue = await db.debtOutbox.toArray();
    expect(queue).toHaveLength(1);
    expect(queue[0]).toMatchObject({ itemId: d.id, status: "pending", payload: { kind: "debt", id: d.id, personName: "Mama Nkechi shop", initialKobo: 5_000_000 } });
  });

  it("creates no entry: borrowing is not spending", async () => {
    await owe();
    expect(await db.entries.count()).toBe(0);
    expect(await db.outbox.count()).toBe(0);
  });

  it("shows what is owed, paid and left straight away", async () => {
    const d = await owe();
    expect((await view(d.id)).figures).toMatchObject({ totalKobo: 5_000_000, paidKobo: 0, remainingKobo: 5_000_000, status: "OPEN" });
  });

  it.each([
    ["a one-letter name", { personName: "T", initialKobo: 100 }],
    ["a name that is too long", { personName: "x".repeat(41), initialKobo: 100 }],
    ["zero", { personName: "Tunde", initialKobo: 0 }],
    ["a decimal", { personName: "Tunde", initialKobo: 12.5 }],
    ["more than the largest amount", { personName: "Tunde", initialKobo: MAX_AMOUNT_KOBO + 1 }],
    ["a day that is not real", { personName: "Tunde", initialKobo: 100, dueOn: "2026-02-31" }],
  ])("refuses %s, and saves nothing", async (_label, input) => {
    await expect(createDebt(db, input as never)).rejects.toBeInstanceOf(DebtInputError);
    expect(await db.debts.count()).toBe(0);
    expect(await db.debtOutbox.count()).toBe(0);
  });

  it("stops at 200 debts, but never at deleting one", async () => {
    for (let i = 0; i < MAX_DEBTS; i++) await db.debts.add({ id: `d${i}`, direction: "I_OWE", personName: `P${i}`, initialKobo: 1, dueOn: null, note: null, forgivenAt: null, celebratedAt: null, clientUpdatedAt: new Date().toISOString(), deleted: false, synced: true });
    await expect(owe("One too many")).rejects.toBeInstanceOf(DebtInputError);
    await deleteDebt(db, "d0");
    await expect(owe("Now there is room")).resolves.toBeDefined();
  });

  it("two people with the same name are both kept (two phones may both have added Tunde)", async () => {
    await owe("Tunde");
    await owe("Tunde");
    expect(await listDebts(db)).toHaveLength(2);
  });
});

describe("paying a debt back, offline", () => {
  it("is ONE ordinary entry that carries the debt, in the debt repayment category, saved and queued as an entry", async () => {
    const d = await owe();
    const e = await recordRepayment(db, d.id, { amountKobo: 2_000_000, note: "first part" });
    expect(e).toMatchObject({ type: "EXPENSE", amountKobo: 2_000_000, debtId: d.id, categoryId: DEBT_REPAYMENT_CATEGORY_ID, counterparty: "Tunde", note: "first part", synced: false });
    const queued = await db.outbox.toArray();
    expect(queued).toHaveLength(1);
    expect(queued[0].payload).toMatchObject({ id: e.id, debtId: d.id, categoryId: DEBT_REPAYMENT_CATEGORY_ID });
    expect(await db.entries.count()).toBe(1); // one record, nothing to keep in step
  });

  it("lowers what is left at once, and a smaller second payment keeps adding up", async () => {
    const d = await owe();
    await recordRepayment(db, d.id, { amountKobo: 2_000_000 });
    expect((await view(d.id)).figures).toMatchObject({ paidKobo: 2_000_000, remainingKobo: 3_000_000, status: "OPEN" });
    await recordRepayment(db, d.id, { amountKobo: 500_000 });
    expect((await view(d.id)).figures).toMatchObject({ paidKobo: 2_500_000, remainingKobo: 2_500_000 });
  });

  it("clears the debt when the last payment lands, on the day of that payment", async () => {
    const d = await owe("Ada", 1_000_000);
    await recordRepayment(db, d.id, { amountKobo: 400_000, occurredAt: "2026-11-03T09:00:00.000Z" });
    await recordRepayment(db, d.id, { amountKobo: 600_000, occurredAt: "2026-11-04T09:00:00.000Z" });
    const f = (await view(d.id)).figures;
    expect(f).toMatchObject({ status: "CLEARED", remainingKobo: 0 });
    expect(f.clearedAt?.toISOString()).toBe("2026-11-04T09:00:00.000Z");
  });

  it("never refuses a payment above what is left: the screen asks first, and the extra is shown quietly", async () => {
    const d = await owe("Ada", 1_000_000);
    expect(overpaidBy(1_000_000, 1_500_000)).toBe(500_000);
    expect(overpaidBy(1_000_000, 400_000)).toBe(0);
    await recordRepayment(db, d.id, { amountKobo: 1_500_000 });
    expect((await view(d.id)).figures).toMatchObject({ status: "CLEARED", remainingKobo: 0, overpaidKobo: 500_000 });
  });

  it("undo is the ordinary entry delete, and the debt follows with nothing to repair", async () => {
    const d = await owe();
    const e = await recordRepayment(db, d.id, { amountKobo: 5_000_000 });
    expect((await view(d.id)).figures.status).toBe("CLEARED");
    await removeEntry(db, e.id);
    expect((await view(d.id)).figures).toMatchObject({ status: "OPEN", paidKobo: 0 });
    await restoreEntry(db, e.id);
    expect((await view(d.id)).figures.status).toBe("CLEARED");
  });

  it("editing the amount from Activity changes the debt the same way", async () => {
    const d = await owe();
    const e = await recordRepayment(db, d.id, { amountKobo: 2_000_000 });
    await editEntry(db, e.id, { amountKobo: 1_500_000 });
    expect((await view(d.id)).figures).toMatchObject({ paidKobo: 1_500_000, remainingKobo: 3_500_000 });
  });

  it("keeps the debt repayment category while the entry is a repayment, whatever is asked for", async () => {
    const d = await owe();
    const e = await recordRepayment(db, d.id, { amountKobo: 100 });
    const edited = await editEntry(db, e.id, { categoryId: "cat_food", note: "edited" });
    expect(edited.categoryId).toBe(DEBT_REPAYMENT_CATEGORY_ID);
    const unlinked = await editEntry(db, e.id, { debtId: null, categoryId: "cat_food" });
    expect(unlinked).toMatchObject({ debtId: null, categoryId: "cat_food" });
  });

  it("an ordinary entry made without a debt is not touched by any of this", async () => {
    const e = await createEntry(db, { type: "EXPENSE", amountKobo: 500, categoryId: "cat_food" });
    expect(e).toMatchObject({ debtId: null, categoryId: "cat_food" });
    expect((await db.outbox.toArray())[0].payload).toMatchObject({ debtId: null });
  });

  it("cannot repay a debt that is not there", async () => {
    await expect(recordRepayment(db, "nope", { amountKobo: 100 })).rejects.toBeInstanceOf(DebtInputError);
    const d = await owe();
    await deleteDebt(db, d.id);
    await expect(recordRepayment(db, d.id, { amountKobo: 100 })).rejects.toBeInstanceOf(DebtInputError);
    expect(await db.entries.count()).toBe(0);
  });

  it("owed to me (later): money coming back is an income entry for the same debt", async () => {
    const d = await createDebt(db, { personName: "Ada", initialKobo: 1_000_000, direction: "OWED_TO_ME" });
    const e = await recordRepayment(db, d.id, { amountKobo: 400_000 });
    expect(e.type).toBe("INCOME");
    expect((await view(d.id)).figures).toMatchObject({ paidKobo: 400_000, remainingKobo: 600_000 });
  });
});

describe("borrowing more, forgiving, and the other changes", () => {
  it("borrowing more on a cleared debt reopens it, and undoing that closes it again", async () => {
    const d = await owe("Ada", 1_000_000);
    await recordRepayment(db, d.id, { amountKobo: 1_000_000 });
    expect((await view(d.id)).figures.status).toBe("CLEARED");
    const more = await addIncrease(db, d.id, { amountKobo: 500_000, addedOn: "2026-11-05", note: " more rent " });
    expect(more).toMatchObject({ note: "more rent", addedOn: "2026-11-05" });
    expect((await view(d.id)).figures).toMatchObject({ status: "OPEN", totalKobo: 1_500_000, remainingKobo: 500_000 });
    await undoIncrease(db, more.id);
    expect((await view(d.id)).figures.status).toBe("CLEARED");
    await restoreIncrease(db, more.id);
    expect((await view(d.id)).figures.remainingKobo).toBe(500_000);
  });

  it("queues each change, in order, after the debt it belongs to", async () => {
    const d = await owe();
    const more = await addIncrease(db, d.id, { amountKobo: 100 });
    const kinds = (await db.debtOutbox.orderBy("seq").toArray()).map((o) => [o.payload.kind, o.itemId]);
    expect(kinds).toEqual([["debt", d.id], ["increase", more.id]]);
  });

  it("refuses a total that PennyPlan cannot keep, whether by borrowing more or by editing the first amount", async () => {
    const d = await owe("Big", MAX_AMOUNT_KOBO - 100);
    await expect(addIncrease(db, d.id, { amountKobo: 101 })).rejects.toBeInstanceOf(DebtInputError);
    await addIncrease(db, d.id, { amountKobo: 100 });
    await expect(editDebt(db, d.id, { initialKobo: MAX_AMOUNT_KOBO })).rejects.toBeInstanceOf(DebtInputError);
  });

  it("forgiving closes it without counting anything as paid, and reopening brings it back", async () => {
    const d = await owe();
    await recordRepayment(db, d.id, { amountKobo: 1_000_000 });
    await forgiveDebt(db, d.id);
    const forgiven = await view(d.id);
    expect(forgiven.figures.status).toBe("FORGIVEN");
    expect(forgiven.debt.forgivenAt).not.toBeNull();
    await reopenDebt(db, d.id);
    expect((await view(d.id)).figures.status).toBe("OPEN");
  });

  it("remembers that the cleared moment was shown, and sends it so no other phone shows it again", async () => {
    const d = await owe();
    await markCelebrated(db, d.id);
    expect((await view(d.id)).debt.celebratedAt).not.toBeNull();
    const last = (await db.debtOutbox.orderBy("seq").last())!;
    expect(last.payload).toMatchObject({ kind: "debt", celebratedAt: expect.any(String) });
  });

  it("edits the name, the due date and the note, and a later edit always has a later time", async () => {
    const d = await owe();
    const a = await editDebt(db, d.id, { personName: "Tunde A.", dueOn: "2026-12-01" });
    const b = await editDebt(db, d.id, { note: "call him" });
    expect(b).toMatchObject({ personName: "Tunde A.", dueOn: "2026-12-01", note: "call him" });
    expect(Date.parse(b.clientUpdatedAt)).toBeGreaterThan(Date.parse(a.clientUpdatedAt));
    expect(Date.parse(a.clientUpdatedAt)).toBeGreaterThan(Date.parse(d.clientUpdatedAt));
  });

  it("a corrected edit replaces the version the server refused", async () => {
    const d = await owe();
    const first = (await db.debtOutbox.toArray())[0];
    await db.debtOutbox.update(first.seq!, { status: "rejected", error: { code: "BAD_REQUEST", message: "no" } });
    await editDebt(db, d.id, { personName: "Tunde again" });
    const queue = await db.debtOutbox.toArray();
    expect(queue.filter((o) => o.status === "rejected")).toHaveLength(0);
    expect(queue.filter((o) => o.status === "pending")).toHaveLength(1);
  });
});

describe("deleting a debt", () => {
  it("by default keeps the payments as ordinary spending and removes only the link, with nothing extra to send", async () => {
    const d = await owe();
    const e = await recordRepayment(db, d.id, { amountKobo: 2_000_000 });
    await db.outbox.clear(); // pretend the entry was sent
    await deleteDebt(db, d.id);
    expect(await listDebts(db)).toEqual([]);
    expect(await db.entries.get(e.id)).toMatchObject({ debtId: null, deleted: false, amountKobo: 2_000_000 });
    expect(await db.outbox.count()).toBe(0);
    expect((await db.debtOutbox.orderBy("seq").last())!.payload).toMatchObject({ kind: "debt", deleted: true });
  });

  it("can remove the payments too, in the same step, as ordinary entry deletions", async () => {
    const d = await owe();
    const e = await recordRepayment(db, d.id, { amountKobo: 2_000_000 });
    await deleteDebt(db, d.id, { removePayments: true });
    expect((await db.entries.get(e.id))?.deleted).toBe(true);
    const queued = await db.outbox.toArray();
    expect(queued.at(-1)?.payload).toMatchObject({ id: e.id, deleted: true });
  });

  it("deleting twice is fine, and another debt's payments are untouched", async () => {
    const a = await owe("Ayo");
    const b = await owe("Bola");
    const eb = await recordRepayment(db, b.id, { amountKobo: 100 });
    await deleteDebt(db, a.id);
    await deleteDebt(db, a.id);
    expect((await db.entries.get(eb.id))?.debtId).toBe(b.id);
    expect(await db.debtOutbox.where("itemId").equals(a.id).count()).toBe(2); // create + one delete
  });
});

describe("the list", () => {
  it("leaves out deleted debts, undone increases and deleted payments", async () => {
    const a = await owe("Ayo", 1_000);
    const b = await owe("Bola", 1_000);
    const more = await addIncrease(db, a.id, { amountKobo: 500 });
    await undoIncrease(db, more.id);
    const paid = await recordRepayment(db, a.id, { amountKobo: 200 });
    await removeEntry(db, paid.id);
    await deleteDebt(db, b.id);
    const list = await listDebts(db);
    expect(list.map((v) => v.debt.id)).toEqual([a.id]);
    expect(list[0].increases).toEqual([]);
    expect(list[0].figures).toMatchObject({ totalKobo: 1_000, paidKobo: 0 });
  });

  it("sorts open debts by earliest due date (none last), then the smallest left, then name", async () => {
    const late = await owe("Late", 100, { dueOn: "2026-12-30" });
    const soon = await owe("Soon", 900, { dueOn: "2026-11-10" });
    const noneBig = await owe("NoneBig", 900);
    const noneSmall = await owe("NoneSmall", 100);
    const ids = sortOpenDebts(await listDebts(db)).map((v) => v.debt.id);
    expect(ids).toEqual([soon.id, late.id, noneSmall.id, noneBig.id]);
  });

  it("today is a plain local day", () => {
    expect(localDay(new Date(2026, 10, 5))).toBe("2026-11-05");
    expect(localDay(new Date(2027, 0, 9))).toBe("2027-01-09");
  });
});

describe("unsent work is never lost", () => {
  it("counts debts and entries together as one pile of unsent work", async () => {
    expect(await hasUnsynced(db)).toBe(false);
    await owe();
    expect(await hasUnsynced(db)).toBe(true);
    const d = (await listDebts(db))[0].debt;
    await recordRepayment(db, d.id, { amountKobo: 100 });
    expect(await outboxCounts(db)).toEqual({ pending: 2, rejected: 0 });
  });

  it("wiping the phone for a different person clears debts too", async () => {
    await bindOwner(db, "u1");
    const d = await owe();
    await recordRepayment(db, d.id, { amountKobo: 100 });
    await addIncrease(db, d.id, { amountKobo: 100 });
    await clearLocalData(db);
    expect([await db.debts.count(), await db.debtIncreases.count(), await db.debtOutbox.count(), await db.entries.count(), await db.outbox.count()]).toEqual([0, 0, 0, 0, 0]);
  });
});

// ------------------------------------------------------------------------------ the server's copy

const server = (id: string, over: Record<string, unknown> = {}, increases: unknown[] = []) =>
  ({
    id,
    direction: "I_OWE",
    personName: "From server",
    initialKobo: 700_000,
    dueOn: null,
    note: null,
    forgivenAt: null,
    celebratedAt: null,
    clientUpdatedAt: "2026-11-02T09:00:00.000Z",
    createdAt: "2026-11-01T09:00:00.000Z",
    deletedAt: null,
    increases,
    totalKobo: 700_000,
    paidKobo: 0,
    remainingKobo: 700_000,
    overpaidKobo: 0,
    status: "OPEN",
    clearedAt: null,
    ...over,
  }) as unknown as ServerDebt;
const serverIncrease = (id: string, debtId: string, over: Record<string, unknown> = {}) => ({ id, debtId, amountKobo: 100_000, addedOn: "2026-11-03", note: null, clientUpdatedAt: "2026-11-03T09:00:00.000Z", deletedAt: null, ...over });
const merge = async (items: ServerDebt[], before?: Awaited<ReturnType<typeof snapshotSynced>>) => mergeServerDebts(db, items, before ?? (await snapshotSynced(db)));

describe("bringing the server's debts onto this phone", () => {
  it("fills a new phone with debts and their increases, ready to show with no signal", async () => {
    expect(await merge([server("a", {}, [serverIncrease("i1", "a")]), server("b", { personName: "Ada", initialKobo: 300_000 })])).toBe(3);
    const list = await listDebts(db);
    expect(list.map((v) => v.debt.personName).sort()).toEqual(["Ada", "From server"]);
    expect(list.find((v) => v.debt.id === "a")!.figures.totalKobo).toBe(800_000);
    expect(await db.debts.get("a")).toMatchObject({ synced: true });
  });

  it("never overwrites a change that is still waiting to be sent, or a newer edit made on this phone", async () => {
    const d = await owe("Mine");
    await merge([server(d.id, { personName: "Theirs", clientUpdatedAt: new Date(Date.now() + 60_000).toISOString() })]);
    expect((await db.debts.get(d.id))?.personName).toBe("Mine");
    await db.debtOutbox.clear();
    await db.debts.update(d.id, { synced: true });
    await merge([server(d.id, { personName: "Older", clientUpdatedAt: "2020-01-01T00:00:00.000Z" })]);
    expect((await db.debts.get(d.id))?.personName).toBe("Mine");
  });

  it("takes a newer edit made on another phone, and says nothing changed when nothing did", async () => {
    await merge([server("x", { personName: "Old", clientUpdatedAt: "2026-11-01T00:00:00.000Z" })]);
    expect(await merge([server("x", { personName: "Old", clientUpdatedAt: "2026-11-01T00:00:00.000Z" })])).toBe(0);
    expect(await merge([server("x", { personName: "New", clientUpdatedAt: "2026-11-02T00:00:00.000Z" })])).toBe(1);
    expect((await db.debts.get("x"))?.personName).toBe("New");
  });

  it("learns that a debt was deleted on another phone, but only if it was safely sent before the list was asked for", async () => {
    await merge([server("old")]); // safely on the server and on this phone
    const before = await snapshotSynced(db);
    const racing = await owe("Sent while the list was on its way");
    await db.debtOutbox.clear();
    await db.debts.update(racing.id, { synced: true }); // sent after the snapshot, so the list cannot know it yet
    await merge([], before); // the server lists nothing
    expect((await db.debts.get("old"))?.deleted).toBe(true);
    expect((await db.debts.get(racing.id))?.deleted).toBe(false);
  });

  it("learns that a 'borrowed more' was undone elsewhere, and never touches one still waiting here", async () => {
    await merge([server("a", {}, [serverIncrease("i1", "a")])]);
    const mine = await addIncrease(db, "a", { amountKobo: 5 });
    await merge([server("a", {}, [])]);
    expect((await db.debtIncreases.get("i1"))?.deleted).toBe(true);
    expect((await db.debtIncreases.get(mine.id))?.deleted).toBe(false);
  });

  it("repayments come with the entries, so the totals add up on a new phone too", async () => {
    await merge([server("a")]);
    await db.entries.put({ id: "e1", type: "EXPENSE", amountKobo: 200_000, categoryId: DEBT_REPAYMENT_CATEGORY_ID, accountId: null, occurredAt: new Date().toISOString(), note: null, counterparty: "Tunde", source: "MANUAL", confidence: null, debtId: "a", clientUpdatedAt: new Date().toISOString(), deleted: false, synced: true });
    expect((await view("a")).figures).toMatchObject({ paidKobo: 200_000, remainingKobo: 500_000 });
  });
});
