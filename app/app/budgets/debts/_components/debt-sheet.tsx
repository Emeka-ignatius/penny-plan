"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { friendlyError } from "@/lib/messages/messages";
import { formatNaira, parseNairaInput } from "@/lib/money";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { addIncrease, deleteDebt, editDebt, forgiveDebt, reopenDebt, undoIncrease, type DebtView } from "@/lib/offline-sync/debts";
import { useApp } from "@/app/app/_components/app-provider";
import { AmountField, NoteField } from "@/app/app/_components/entries/entry-fields";
import { useCopy } from "@/app/app/_lib/use-t";
import { nairaText } from "@/app/app/budgets/_lib/budgets";
import { amountProblemText, debtProblemText } from "../_lib/debt-problems";
import { dueLabel, paidPercent, shortDay } from "../_lib/debt-view";

type Step = "view" | "edit" | "more" | "forgive" | "delete";
const field = "h-[52px] rounded-lg border-pp-input-border px-[14px] text-base";
const dayOf = (iso: string) => new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" });

/**
 * One debt: where it stands, its history, and everything that can be changed. Each change (edit, borrowed more, forgive, delete)
 * is a small step inside this sheet, so nothing is a dead end and a typed amount is never lost. Saved on the phone first.
 */
export function DebtSheet({ debtId, views, onClose, onPay }: { debtId: string | null; views: DebtView[]; onClose: () => void; onPay: (id: string) => void }) {
  const { copy, lang, diary, syncAndRefresh, openEntry } = useApp();
  const d = useCopy(debtsArea);
  const view = debtId ? (views.find((v) => v.debt.id === debtId) ?? null) : null;
  const [step, setStep] = useState<Step>("view");
  const [payments, setPayments] = useState<LocalEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [nameText, setNameText] = useState("");
  const [amountText, setAmountText] = useState("");
  const [dueOn, setDueOn] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    setStep("view");
    setProblem(null);
    setBusy(false);
  }, [debtId]);

  // What was paid: the entries that carry this debt's id. Re-read whenever the diary changes.
  useEffect(() => {
    if (!debtId) return;
    let live = true;
    void diary.db.entries
      .where("debtId")
      .equals(debtId)
      .filter((e) => !e.deleted)
      .toArray()
      .then((rows) => live && setPayments(rows));
    return () => {
      live = false;
    };
  }, [debtId, diary.db, diary.entries, diary.counts]);

  const history = useMemo(() => {
    if (!view) return [];
    const rows: { key: string; at: number; kind: "paid" | "more"; id: string; text: string; note: string | null }[] = [
      ...payments.map((e) => ({ key: `p-${e.id}`, at: Date.parse(e.occurredAt), kind: "paid" as const, id: e.id, text: d.historyPaid(formatNaira(e.amountKobo), dayOf(e.occurredAt)), note: e.note })),
      ...view.increases.map((i) => ({ key: `m-${i.id}`, at: Date.parse(`${i.addedOn}T12:00:00`), kind: "more" as const, id: i.id, text: d.historyBorrowed(formatNaira(i.amountKobo), shortDay(i.addedOn)), note: i.note })),
    ];
    return rows.sort((a, b) => b.at - a.at);
  }, [payments, view, d]);

  /** One way to run a change: busy while it runs, then close (or step back) and send. A problem is said in words, never as a code. */
  async function run(change: () => Promise<unknown>, after: () => void) {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      await change();
      after();
      await diary.refresh();
      void syncAndRefresh();
    } catch (error) {
      const text = debtProblemText(error, d, copy);
      if (text) setProblem(text);
      else {
        const message = friendlyError(error, lang);
        toast(message.title, { description: message.body });
      }
    } finally {
      setBusy(false);
    }
  }

  function startEdit() {
    if (!view) return;
    setNameText(view.debt.personName);
    setAmountText(nairaText(view.debt.initialKobo));
    setDueOn(view.debt.dueOn ?? "");
    setNote(view.debt.note ?? "");
    setProblem(null);
    setStep("edit");
  }
  function startMore() {
    setAmountText("");
    setNote("");
    setProblem(null);
    setStep("more");
  }

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!view) return;
    const parsed = parseNairaInput(amountText);
    if (!parsed.ok) return setProblem(amountProblemText(parsed.reason, copy));
    void run(() => editDebt(diary.db, view.debt.id, { personName: nameText, initialKobo: parsed.kobo, dueOn: dueOn || null, note }).then(() => undefined), () => setStep("view"));
  }

  function saveMore(e: FormEvent) {
    e.preventDefault();
    if (!view) return;
    const parsed = parseNairaInput(amountText);
    if (!parsed.ok) return setProblem(amountProblemText(parsed.reason, copy));
    void run(
      async () => {
        const increase = await addIncrease(diary.db, view.debt.id, { amountKobo: parsed.kobo, note });
        toast(d.moreSaved(formatNaira(parsed.kobo)), {
          duration: 10_000,
          action: {
            label: d.undoMore,
            onClick: () =>
              void undoIncrease(diary.db, increase.id)
                .then(() => diary.refresh())
                .then(() => syncAndRefresh()),
          },
        });
      },
      () => setStep("view"),
    );
  }

  const figures = view?.figures;
  const open = figures?.status === "OPEN";
  const left = figures ? formatNaira(figures.remainingKobo) : "";
  const due = view && open ? dueLabel(view.debt.dueOn, d) : null;
  const percent = figures ? paidPercent(figures.paidKobo, figures.totalKobo) : 0;

  return (
    <ResponsiveSheet open={!!debtId && !!view} onClose={onClose} title={step === "edit" ? d.editTitle : step === "more" && view ? d.moreTitle(view.debt.personName) : (view?.debt.personName ?? d.title)}>
      {view && figures && step === "view" && (
        <div className="space-y-5 pt-2">
          <section aria-label={d.rowLeft(left, formatNaira(figures.totalKobo))} className="space-y-2">
            <p className="pp-num flex flex-wrap items-baseline gap-x-2">
              <span className="text-amount-hero">{left}</span>
              <span className="text-body-md text-pp-ink-muted">{d.ofTotal(formatNaira(figures.totalKobo))}</span>
            </p>
            <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={d.progressLabel(percent)} className="block h-2.5 w-full overflow-hidden rounded-full bg-pp-sunken">
              <span className="pp-motion block h-full rounded-full bg-pp-brand transition-[width] duration-300 ease-pp" style={{ width: `${percent}%` }} />
            </span>
            {(due || figures.overpaidKobo > 0) && <p className="pp-num text-body-sm text-pp-ink-muted">{[due, figures.overpaidKobo > 0 ? d.overpaidNote(formatNaira(figures.overpaidKobo)) : null].filter(Boolean).join(" · ")}</p>}
            {view.debt.note && <p className="text-body-md">{view.debt.note}</p>}
          </section>

          {open && (
            <Button size="app" block onClick={() => onPay(view.debt.id)}>
              {d.pay}
            </Button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button size="app" variant="secondary" onClick={startEdit}>
              {d.edit}
            </Button>
            <Button size="app" variant="secondary" onClick={startMore}>
              {d.borrowedMore}
            </Button>
            {figures.status === "FORGIVEN" ? (
              <Button size="app" variant="secondary" loading={busy} onClick={() => void run(() => reopenDebt(diary.db, view.debt.id).then(() => toast(d.reopened)), () => undefined)}>
                {d.reopen}
              </Button>
            ) : (
              <Button size="app" variant="secondary" onClick={() => setStep("forgive")}>
                {d.forgive}
              </Button>
            )}
            <Button size="app" variant="ghost" onClick={() => setStep("delete")}>
              {d.deleteDebt}
            </Button>
          </div>

          <section aria-labelledby="debt-history" className="space-y-2">
            <h3 id="debt-history" className="text-label-md">
              {d.historyTitle}
            </h3>
            <ul className="divide-y divide-pp-outline rounded-pp-lg border border-pp-outline bg-pp-surface">
              {history.map((row) => (
                <li key={row.key} className="flex items-center gap-2 px-3 py-2">
                  {row.kind === "paid" ? (
                    <button type="button" aria-label={d.openPayment} onClick={() => openEntry(row.id)} className="min-h-touch min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
                      <span className="pp-num block text-body-md">{row.text}</span>
                      {row.note && <span className="block truncate text-body-sm text-pp-ink-muted">{row.note}</span>}
                    </button>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className="pp-num block text-body-md">{row.text}</span>
                        {row.note && <span className="block truncate text-body-sm text-pp-ink-muted">{row.note}</span>}
                      </span>
                      <Button type="button" size="app" variant="ghost" disabled={busy} onClick={() => void run(() => undoIncrease(diary.db, row.id), () => undefined)}>
                        {d.undoMore}
                      </Button>
                    </>
                  )}
                </li>
              ))}
              <li className="px-3 py-2">
                <span className="pp-num text-body-md text-pp-ink-muted">{d.historyStart(formatNaira(view.debt.initialKobo))}</span>
              </li>
            </ul>
            {payments.length === 0 && <p className="text-body-sm text-pp-ink-muted">{d.noPayments}</p>}
          </section>
        </div>
      )}

      {view && step === "edit" && (
        <form onSubmit={saveEdit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="debt-edit-who" className="text-label-md">
              {d.who}
            </Label>
            <Input id="debt-edit-who" value={nameText} onChange={(e) => setNameText(e.target.value)} maxLength={40} autoComplete="off" className={field} />
          </div>
          <AmountField value={amountText} onChange={setAmountText} problem={problem} label={d.howMuch} />
          <div className="space-y-1.5">
            <Label htmlFor="debt-edit-due" className="text-label-md">
              {d.dueDate}
            </Label>
            <div className="flex gap-2">
              <Input id="debt-edit-due" type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} className={field} />
              {dueOn && (
                <Button type="button" variant="ghost" size="app" onClick={() => setDueOn("")}>
                  {d.clearDate}
                </Button>
              )}
            </div>
          </div>
          <NoteField value={note} onChange={setNote} />
          <Button size="app" type="submit" block loading={busy}>
            {busy ? copy.saving : copy.save}
          </Button>
          <Button size="app" type="button" variant="ghost" block disabled={busy} onClick={() => setStep("view")}>
            {d.back}
          </Button>
        </form>
      )}

      {view && step === "more" && (
        <form onSubmit={saveMore} className="space-y-4 pt-2">
          <AmountField value={amountText} onChange={setAmountText} problem={problem} autoFocus label={d.howMuch} />
          <NoteField value={note} onChange={setNote} />
          <p className="text-body-sm text-pp-ink-muted">{d.borrowNotIncome}</p>
          <Button size="app" type="submit" block loading={busy}>
            {busy ? copy.saving : copy.save}
          </Button>
          <Button size="app" type="button" variant="ghost" block disabled={busy} onClick={() => setStep("view")}>
            {d.back}
          </Button>
        </form>
      )}

      {view && figures && step === "forgive" && (
        <div className="space-y-3 pt-2">
          <p className="text-title-md">{d.forgiveTitle}</p>
          <p className="pp-num text-body-md">{d.forgiveBody(left)}</p>
          <Button size="app" block loading={busy} onClick={() => void run(() => forgiveDebt(diary.db, view.debt.id).then(() => toast(d.forgiven)), onClose)}>
            {d.forgiveYes}
          </Button>
          <Button size="app" variant="ghost" block disabled={busy} onClick={() => setStep("view")}>
            {d.back}
          </Button>
        </div>
      )}

      {view && step === "delete" && (
        <div className="space-y-3 pt-2">
          <p className="text-title-md">{d.deleteTitle}</p>
          <p className="text-body-md">{d.deleteBody}</p>
          <Button size="app" block loading={busy} onClick={() => void run(() => deleteDebt(diary.db, view.debt.id).then(() => toast(d.deleted)), onClose)}>
            {d.deleteKeep}
          </Button>
          <Button size="app" variant="destructive" block disabled={busy} onClick={() => void run(() => deleteDebt(diary.db, view.debt.id, { removePayments: true }).then(() => toast(d.deleted)), onClose)}>
            {d.deleteRemove}
          </Button>
          <Button size="app" variant="ghost" block disabled={busy} onClick={() => setStep("view")}>
            {d.back}
          </Button>
        </div>
      )}
    </ResponsiveSheet>
  );
}
