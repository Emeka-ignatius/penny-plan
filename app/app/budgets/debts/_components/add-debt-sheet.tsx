"use client";

import { useEffect, useState, type FormEvent } from "react";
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

const field = "h-[52px] rounded-lg border-input px-[14px] text-base";

/**
 * Add a debt: who, how much, and (if you like) when and a note. If that person is already an open debt, ask once whether to add
 * to it or keep a separate one. Saved on the phone first, so it works with no signal. Borrowing is not spending, so nothing
 * here creates an entry.
 */
export function AddDebtSheet({ open, views, prefill, onClose }: { open: boolean; views: DebtView[]; prefill?: { name: string; amount: string }; onClose: () => void }) {
  const { copy, lang, diary, syncAndRefresh } = useApp();
  const d = useCopy(debtsArea);
  const [name, setName] = useState("");
  const [amountText, setAmountText] = useState("");
  const [dueOn, setDueOn] = useState("");
  const [note, setNote] = useState("");
  const [nameProblem, setNameProblem] = useState<string | null>(null);
  const [amountProblem, setAmountProblem] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "exists">("form");
  const [busy, setBusy] = useState(false);

  // Start fresh each time it opens.
  useEffect(() => {
    if (!open) return;
    setName(prefill?.name ?? "");
    setAmountText(prefill?.amount ?? "");
    setDueOn("");
    setNote("");
    setNameProblem(null);
    setAmountProblem(null);
    setStep("form");
    setBusy(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on opening, not when the address changes
  }, [open]);

  const existing = findOpenSameName(views, name);

  async function save(mode: "check" | "separate" | "merge") {
    if (busy) return;
    const parsed = parseNairaInput(amountText);
    setNameProblem(null);
    setAmountProblem(null);
    if (!parsed.ok) return setAmountProblem(amountProblemText(parsed.reason, copy));
    if (mode === "check" && existing) return setStep("exists");

    setBusy(true);
    try {
      if (mode === "merge" && existing) await addIncrease(diary.db, existing.debt.id, { amountKobo: parsed.kobo, note });
      else await createDebt(diary.db, { personName: name, initialKobo: parsed.kobo, dueOn: dueOn || null, note });
      toast(d.debtSaved, { duration: 4000 });
      onClose();
      await diary.refresh();
      void syncAndRefresh();
    } catch (error) {
      const text = debtProblemText(error, d, copy);
      setStep("form");
      if (text) {
        if (text === d.problems.name) setNameProblem(text);
        else setAmountProblem(text);
      } else {
        const message = friendlyError(error, lang);
        toast(message.title, { description: message.body });
      }
    } finally {
      setBusy(false);
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void save("check");
  };

  return (
    <ResponsiveSheet open={open} onClose={onClose} title={step === "exists" && existing ? existing.debt.personName : d.addTitle}>
      {step === "form" ? (
        <form onSubmit={submit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="debt-who" className="text-label-md">
              {d.who}
            </Label>
            <Input id="debt-who" value={name} onChange={(e) => setName(e.target.value)} placeholder={d.whoPlaceholder} autoComplete="off" maxLength={40} autoFocus aria-invalid={!!nameProblem} aria-describedby={nameProblem ? "debt-who-problem" : undefined} className={field} />
            {nameProblem && (
              <p id="debt-who-problem" role="alert" className="text-body-sm text-pp-warning">
                {nameProblem}
              </p>
            )}
          </div>
          <AmountField value={amountText} onChange={setAmountText} problem={amountProblem} label={d.howMuch} />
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
            {busy ? copy.saving : d.saveDebt}
          </Button>
        </form>
      ) : (
        <div className="space-y-3 pt-2">
          <p className="text-body-md">{d.exists(existing?.debt.personName ?? name)}</p>
          <Button size="app" block loading={busy} onClick={() => void save("merge")}>
            {d.existsAdd}
          </Button>
          <Button size="app" variant="secondary" block disabled={busy} onClick={() => void save("separate")}>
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
