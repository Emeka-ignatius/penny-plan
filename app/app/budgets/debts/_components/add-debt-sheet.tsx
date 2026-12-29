"use client";

import { Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { friendlyError } from "@/lib/messages/messages";
import { parseNairaInput } from "@/lib/money";
import { addIncrease, createDebt, type DebtView } from "@/lib/offline-sync/debts";
import { useApp } from "@/app/app/_components/app-provider";
import { AmountField, NoteField } from "@/app/app/_components/entries/entry-fields";
import { useCopy } from "@/app/app/_lib/use-t";
import { amountProblemText, debtProblemText } from "../_lib/debt-problems";
import { findOpenSameName } from "../_lib/debt-view";
import type { PrefillPerson } from "../_lib/use-debt-sheet";

const field = "h-[52px] rounded-lg border-pp-input-border px-[14px] text-base";
/** Enough for a group (a family, a few friends) in one go; more can be added afterwards. */
const MAX_ROWS = 20;

interface Row {
  key: number;
  name: string;
  amountText: string;
  nameProblem: string | null;
  amountProblem: string | null;
}

const blankRow = (key: number, name = "", amountText = ""): Row => ({ key, name, amountText, nameProblem: null, amountProblem: null });
const nameKey = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Add debts: who, how much, and (if you like) a due date and a note. Add another person to record several at once: each person is
 * kept as their own debt with their own amount, so each can be paid back separately. The due date and note apply to all of them.
 * If a single name is already an open debt, ask once whether to add to it or keep a separate one. Saved on the phone first, so it
 * works with no signal. Borrowing is not spending, so nothing here creates an entry.
 */
export function AddDebtSheet({ open, views, prefill, onClose }: { open: boolean; views: DebtView[]; prefill?: { name: string; amount: string; note: string; due: string; others: PrefillPerson[] }; onClose: () => void }) {
  const { copy, lang, diary, syncAndRefresh } = useApp();
  const d = useCopy(debtsArea);
  const nextKey = useRef(1);
  const [rows, setRows] = useState<Row[]>([blankRow(0)]);
  const [dueOn, setDueOn] = useState("");
  const [note, setNote] = useState("");
  const [step, setStep] = useState<"form" | "exists">("form");
  const [busy, setBusy] = useState(false);

  // Start fresh each time it opens.
  useEffect(() => {
    if (!open) return;
    // Opened from the Add sheet with what was typed ("I owe Tunde 5k for rent and Ada 3k"): one row per person.
    const people = prefill?.name ? [{ name: prefill.name, amount: prefill.amount }, ...(prefill.others ?? [])] : [{ name: "", amount: "" }];
    nextKey.current = people.length;
    setRows(people.map((p, i) => blankRow(i, p.name, p.amount)));
    setDueOn(prefill?.due ?? "");
    setNote(prefill?.note || (prefill?.others?.[0]?.note ?? ""));
    setStep("form");
    setBusy(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on opening, not when the address changes
  }, [open]);

  const many = rows.length > 1;
  const first = rows[0];
  const existing = !many ? findOpenSameName(views, first.name) : null;

  const patchRow = (key: number, change: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const addRow = () => setRows((all) => (all.length >= MAX_ROWS ? all : [...all, blankRow(nextKey.current++)]));
  const removeRow = (key: number) => setRows((all) => (all.length > 1 ? all.filter((r) => r.key !== key) : all));

  async function saveOne(mode: "check" | "separate" | "merge") {
    const parsed = parseNairaInput(first.amountText);
    patchRow(first.key, { nameProblem: null, amountProblem: null });
    if (!parsed.ok) return patchRow(first.key, { amountProblem: amountProblemText(parsed.reason, copy) });
    if (mode === "check" && existing) return setStep("exists");

    setBusy(true);
    try {
      if (mode === "merge" && existing) await addIncrease(diary.db, existing.debt.id, { amountKobo: parsed.kobo, note });
      else await createDebt(diary.db, { personName: first.name, initialKobo: parsed.kobo, dueOn: dueOn || null, note });
      toast(d.debtSaved, { duration: 4000 });
      onClose();
      await diary.refresh();
      void syncAndRefresh();
    } catch (error) {
      const text = debtProblemText(error, d, copy);
      setStep("form");
      if (text) {
        if (text === d.problems.name) patchRow(first.key, { nameProblem: text });
        else patchRow(first.key, { amountProblem: text });
      } else {
        const message = friendlyError(error, lang);
        toast(message.title, { description: message.body });
      }
    } finally {
      setBusy(false);
    }
  }

  /** Several people: check every row first, then save each as its own debt. A row that could not be saved stays for another try. */
  async function saveMany() {
    const seen = new Set<string>();
    let blocked = false;
    const checked = rows.map((r) => {
      const parsed = parseNairaInput(r.amountText);
      const key = nameKey(r.name);
      let nameProblem: string | null = null;
      if (key.length < 2) nameProblem = d.problems.name;
      else if (seen.has(key)) nameProblem = d.nameTwice;
      else if (findOpenSameName(views, r.name)) nameProblem = d.nameAlreadyOpen(r.name.trim());
      if (key) seen.add(key);
      const amountProblem = parsed.ok ? null : amountProblemText(parsed.reason, copy);
      if (nameProblem || amountProblem) blocked = true;
      return { ...r, nameProblem, amountProblem, kobo: parsed.ok ? parsed.kobo : 0 };
    });
    setRows(checked.map(({ kobo: _kobo, ...row }) => row));
    if (blocked) return;

    setBusy(true);
    const saved = new Set<number>();
    try {
      for (const r of checked) {
        await createDebt(diary.db, { personName: r.name, initialKobo: r.kobo, dueOn: dueOn || null, note });
        saved.add(r.key);
      }
      toast(d.debtsSaved(checked.length), { duration: 4000 });
      onClose();
    } catch (error) {
      // Keep only the people who were not saved, so a second tap does not save anyone twice.
      setRows((all) => all.filter((r) => !saved.has(r.key)));
      const text = debtProblemText(error, d, copy);
      if (text) toast(d.someSaved(saved.size, checked.length), { description: text });
      else {
        const message = friendlyError(error, lang);
        toast(message.title, { description: message.body });
      }
    } finally {
      setBusy(false);
      await diary.refresh();
      void syncAndRefresh();
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    void (many ? saveMany() : saveOne("check"));
  };

  return (
    <ResponsiveSheet open={open} onClose={onClose} title={step === "exists" && existing ? existing.debt.personName : d.addTitle}>
      {step === "form" ? (
        <form onSubmit={submit} className="space-y-4 pt-2">
          {rows.map((r, i) => (
            <div key={r.key} className={many ? "space-y-3 rounded-pp-md border border-pp-outline p-3" : "space-y-4"}>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor={`debt-who-${r.key}`} className="text-label-md">
                    {i === 0 ? d.who : d.whoElse}
                  </Label>
                  {many && (
                    <Button type="button" variant="ghost" size="icon" aria-label={d.removePerson(i + 1)} disabled={busy} onClick={() => removeRow(r.key)} className="-my-2 size-9">
                      <X aria-hidden size={18} strokeWidth={1.75} />
                    </Button>
                  )}
                </div>
                <Input
                  id={`debt-who-${r.key}`}
                  value={r.name}
                  onChange={(e) => patchRow(r.key, { name: e.target.value, nameProblem: null })}
                  placeholder={d.whoPlaceholder}
                  autoComplete="off"
                  maxLength={40}
                  autoFocus={i === 0 || i === rows.length - 1}
                  aria-invalid={!!r.nameProblem}
                  aria-describedby={r.nameProblem ? `debt-who-${r.key}-problem` : undefined}
                  className={field}
                />
                {r.nameProblem && (
                  <p id={`debt-who-${r.key}-problem`} role="alert" className="text-body-sm text-pp-warning">
                    {r.nameProblem}
                  </p>
                )}
              </div>
              <AmountField id={`debt-amount-${r.key}`} value={r.amountText} onChange={(amountText) => patchRow(r.key, { amountText, amountProblem: null })} problem={r.amountProblem} label={d.howMuch} />
            </div>
          ))}

          {rows.length < MAX_ROWS && (
            <Button type="button" variant="ghost" size="app" block className="gap-2" disabled={busy} onClick={addRow}>
              <Plus aria-hidden strokeWidth={2} />
              {d.addPerson}
            </Button>
          )}
          {many && <p className="text-body-sm text-pp-ink-muted">{d.manyHint}</p>}

          <div className="space-y-1.5">
            <Label htmlFor="debt-due" className="text-label-md">
              {d.dueDate}
            </Label>
            <div className="flex gap-2">
              <Input id="debt-due" type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} className={field} />
              {dueOn && (
                <Button type="button" variant="ghost" size="app" onClick={() => setDueOn("")}>
                  {d.clearDate}
                </Button>
              )}
            </div>
          </div>
          <NoteField value={note} onChange={setNote} />
          <p className="text-body-sm text-pp-ink-muted">{d.borrowNotIncome}</p>
          <Button size="app" type="submit" block loading={busy}>
            {busy ? copy.saving : many ? d.saveDebts(rows.length) : d.saveDebt}
          </Button>
        </form>
      ) : (
        <div className="space-y-3 pt-2">
          <p className="text-body-md">{d.exists(existing?.debt.personName ?? first.name)}</p>
          <Button size="app" block loading={busy} onClick={() => void saveOne("merge")}>
            {d.existsAdd}
          </Button>
          <Button size="app" variant="secondary" block disabled={busy} onClick={() => void saveOne("separate")}>
            {d.existsSeparate}
          </Button>
          <Button size="app" variant="ghost" block disabled={busy} onClick={() => setStep("form")}>
            {d.back}
          </Button>
        </div>
      )}
    </ResponsiveSheet>
  );
}
