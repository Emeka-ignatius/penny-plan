"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { friendlyError } from "@/lib/messages/messages";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { overpaidBy, recordRepayment, type DebtView } from "@/lib/offline-sync/debts";
import { removeEntry } from "@/lib/offline-sync/outbox";
import { useAccountList } from "@/lib/queries/accounts";
import { useApp } from "@/app/app/_components/app-provider";
import { WhenPicker } from "@/app/app/_components/entries/add/when-picker";
import { ChannelChips } from "@/app/app/_components/entries/add/channel-chips";
import { AmountField, NoteField } from "@/app/app/_components/entries/entry-fields";
import { isoFromWhen, type When } from "@/app/app/_lib/add/when";
import { useCopy } from "@/app/app/_lib/use-t";
import { nairaText } from "@/app/app/budgets/_lib/budgets";
import { amountProblemText, debtProblemText } from "../_lib/debt-problems";

type Step = "form" | "overpay";

/**
 * Record a payment: one ordinary entry that carries the debt, so safe-to-spend drops and the debt drops from a single entry. If
 * it is more than what is left, ask once (never silently either way). A payment the person really made is never refused. With
 * `pick`, choose which debt first (the chip in the Add sheet opens it this way).
 */
export function PaySheet({ target, views, prefillAmount = "", prefillNote = "", onClose }: { target: string | null; views: DebtView[]; prefillAmount?: string; prefillNote?: string; onClose: () => void }) {
  const { copy, lang, diary, syncAndRefresh } = useApp();
  const d = useCopy(debtsArea);
  const router = useRouter();
  const accounts = useAccountList();
  const open = target !== null;
  const openDebts = views.filter((v) => v.figures.status === "OPEN");

  const [pickedId, setPickedId] = useState<string | null>(null);
  const [amountText, setAmountText] = useState("");
  const [when, setWhen] = useState<When>("today");
  const [accountId, setAccountId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("form");
  const [busy, setBusy] = useState(false);

  // Start fresh each time it opens; with one open debt, "pick" needs no picking.
  useEffect(() => {
    if (!target) return;
    setAmountText(prefillAmount);
    setWhen("today");
    setAccountId(null);
    setNote(prefillNote);
    setProblem(null);
    setStep("form");
    setBusy(false);
    setPickedId(target === "pick" ? (openDebts.length === 1 ? openDebts[0].debt.id : null) : target);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on opening, not on every refresh of the list
  }, [target]);

  const view = pickedId ? (views.find((v) => v.debt.id === pickedId && v.figures.status === "OPEN") ?? null) : null;

  async function save(kobo: number) {
    if (!view || busy) return;
    setBusy(true);
    setProblem(null);
    try {
      const entry = await recordRepayment(diary.db, view.debt.id, { amountKobo: kobo, occurredAt: isoFromWhen(when), accountId, note });
      const after = Math.max(0, view.figures.remainingKobo - kobo);
      const name = view.debt.personName;
      toast(after === 0 ? d.paymentSavedCleared(name) : d.paymentSaved(name, formatNaira(after)), {
        duration: 10_000,
        action: {
          label: copy.undo,
          onClick: () =>
            void removeEntry(diary.db, entry.id)
              .then(() => diary.refresh())
              .then(() => syncAndRefresh()),
        },
      });
      onClose();
      await diary.refresh();
      void syncAndRefresh();
      // A cleared debt gets its moment on the debts page, wherever the payment was started from.
      if (after === 0 && !window.location.pathname.startsWith("/app/budgets/debts")) router.push("/app/budgets/debts");
    } catch (error) {
      const text = debtProblemText(error, d, copy);
      setStep("form");
      if (text) setProblem(text);
      else {
        const message = friendlyError(error, lang);
        toast(message.title, { description: message.body });
      }
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!view) return;
    const parsed = parseNairaInput(amountText);
    if (!parsed.ok) return setProblem(amountProblemText(parsed.reason, copy));
    setProblem(null);
    // More than what is left: ask once. Never silently save the extra, and never silently cut it down.
    if (overpaidBy(view.figures.remainingKobo, parsed.kobo) > 0) return setStep("overpay");
    void save(parsed.kobo);
  }

  const typed = parseNairaInput(amountText);
  const left = view ? formatNaira(view.figures.remainingKobo) : "";

  return (
    <ResponsiveSheet open={open} onClose={onClose} title={view ? d.payTitle(view.debt.personName) : d.pickDebt}>
      {!view ? (
        <div className="space-y-2 pt-2">
          {openDebts.map((v) => (
            <Button key={v.debt.id} type="button" variant="outline" block className="h-auto min-h-touch justify-between gap-3 px-4 py-3 text-left" onClick={() => setPickedId(v.debt.id)}>
              <span className="min-w-0 truncate text-body-md font-semibold">{v.debt.personName}</span>
              <span className="pp-num shrink-0 text-body-sm text-pp-ink-muted">{d.payHint(formatNaira(v.figures.remainingKobo))}</span>
            </Button>
          ))}
        </div>
      ) : step === "form" ? (
        <form onSubmit={submit} className="space-y-4 pt-2">
          <p className="pp-num text-body-md text-pp-ink-muted">{d.payHint(left)}</p>
          <AmountField value={amountText} onChange={setAmountText} problem={problem} autoFocus label={d.howMuch} />
          <Button type="button" variant="tonal" size="app" className="pp-num" onClick={() => setAmountText(nairaText(view.figures.remainingKobo))}>
            {d.payAll(left)}
          </Button>
          <WhenPicker when={when} onChange={setWhen} />
          <ChannelChips accounts={accounts} selectedId={accountId} onPick={setAccountId} />
          <NoteField value={note} onChange={setNote} />
          <Button size="app" type="submit" block loading={busy}>
            {busy ? copy.saving : d.savePayment}
          </Button>
        </form>
      ) : (
        <div className="space-y-3 pt-2">
          <p className="pp-num text-body-md">{d.overpay(left)}</p>
          <Button size="app" block loading={busy} onClick={() => void save(view.figures.remainingKobo)}>
            {d.overpayRecordLeft(left)}
          </Button>
          {typed.ok && (
            <Button size="app" variant="secondary" block disabled={busy} className="pp-num" onClick={() => void save(typed.kobo)}>
              {d.overpayRecordAll(formatNaira(typed.kobo))}
            </Button>
          )}
          <Button size="app" variant="ghost" block disabled={busy} onClick={() => setStep("form")}>
            {d.back}
          </Button>
        </div>
      )}
    </ResponsiveSheet>
  );
}
