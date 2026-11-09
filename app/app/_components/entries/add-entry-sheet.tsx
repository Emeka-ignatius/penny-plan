"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { useApp } from "@/app/app/_components/app-provider";
import { useAccountList } from "@/lib/queries/accounts";
import { useCategories } from "@/lib/queries/categories";
import { createEntry } from "@/lib/offline-sync/outbox";
import { readText } from "@/lib/queries/capture";
import { ApiProblem } from "@/lib/query/api";
import type { DebtHint } from "../../_lib/debt-hint";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { friendlyError, type FriendlyMessage } from "@/lib/messages/messages";
import { cn } from "@/lib/utils";
import { useAnnounceSaved } from "./use-announce-saved";
import { CategoryGrid } from "./category-grid";
import { AmountField, NoteField, TypeToggle } from "./entry-fields";
import { ChannelChips } from "./add/channel-chips";
import { InputTabs } from "./add/input-tabs";
import { QuickCategories } from "./add/quick-categories";
import { WhenPicker } from "./add/when-picker";
import { draftFromCapture, offlineDraft, type CaptureResponse } from "../../_lib/draft";
import { blankForm, formFromDraft, isFilled, withType, type Form } from "../../_lib/add/form";
import { isoFromWhen } from "../../_lib/add/when";

type View = "form" | "category";

// Only when there is a debt still to clear, and in its own chunk: the Add sheet does not carry the debt words.
const PayingBackChip = dynamic(() => import("./add/paying-back-chip"), { ssr: false });
const DebtOffer = dynamic(() => import("./add/debt-offer"), { ssr: false });

const LAST_ACCOUNT = "pp-last-account";
const lastAccount = (): string | null => {
  try {
    return localStorage.getItem(LAST_ACCOUNT);
  } catch {
    return null; // private window or blocked storage: no default, nothing breaks
  }
};
const rememberAccount = (id: string | null) => {
  try {
    if (id) localStorage.setItem(LAST_ACCOUNT, id);
  } catch {
    // not remembered; harmless
  }
};

/**
 * The Add sheet. One screen, three ways to start (type it, say it, paste it) and one card to check and save: the amount
 * in a box, a category in one tap, when it happened, a note if wanted. Nothing needs a connection except reading
 * words or a voice note. What was keyed stays if the sheet is closed by accident, until it is logged or cleared.
 */
export function AddEntrySheet() {
  const { copy, lang, diary, addOpen, addSeed, addCapture, closeSheet } = useApp();
  const announceSaved = useAnnounceSaved();
  const { list, nameOf } = useCategories();
  const accounts = useAccountList();

  const [view, setView] = useState<View>("form");
  const [form, setForm] = useState<Form>(blankForm);
  const [text, setText] = useState("");
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<FriendlyMessage | null>(null);
  const [amountProblem, setAmountProblem] = useState<string | null>(null);
  // Words that sounded like a debt ("paid Tunde 20k", "I owe Ada 50k"), and, for "I owe", the reading held back until the person says it was spending.
  const [debtHint, setDebtHint] = useState<DebtHint | null>(null);
  const [held, setHeld] = useState<CaptureResponse | null>(null);

  const patch = (changes: Partial<Form>) => setForm((f) => ({ ...f, ...changes }));
  const startAgain = () => {
    setForm(blankForm());
    setText("");
    setProblem(null);
    setAmountProblem(null);
    setDebtHint(null);
    setHeld(null);
    setView("form");
  };

  /** Words (typed or pasted) are read by the API and fill the card. With no signal, the card gets the words and the number found. */
  const read = async (typedRaw: string) => {
    const typed = typedRaw.trim();
    if (!typed || reading) return;
    setReading(true);
    setProblem(null);
    try {
      const capture = await readText(typed);
      const hint = capture.debtHint ?? null;
      setDebtHint(hint);
      setHeld(null);
      // "I owe Tunde 50k" is borrowing, not spending: hold the reading back, and show only the debt offer until the person says otherwise.
      if (hint && hint.intent !== "repay") {
        setHeld(capture);
        setText("");
        return;
      }
      const next = draftFromCapture(capture);
      if (!next) return setProblem({ title: "Add an amount", body: copy.noAmount, next: "fix", tone: "info" });
      setForm(formFromDraft(next));
      setAmountProblem(null);
      setText("");
    } catch (error) {
      // The server answered with a problem (signed out, busy): say so kindly. What they typed stays in the box.
      if (error instanceof ApiProblem && !error.offline) return setProblem(friendlyError(error, lang));
      setForm(formFromDraft(offlineDraft(typed)));
      setText("");
    } finally {
      setReading(false);
    }
  };

  /** A voice note the API has already read. If no amount was heard, say what was heard so the person can fix it. */
  const fillFromCapture = (capture: CaptureResponse) => {
    const heard = draftFromCapture(capture);
    if (heard) {
      // no bank on the slip (a credit alert has none): keep the channel they used last rather than leave it empty
      const last = lastAccount();
      const fromDraft = formFromDraft(heard);
      setForm(!fromDraft.accountId && last && accounts.some((a) => a.id === last) ? { ...fromDraft, accountId: last } : fromDraft);
      setAmountProblem(null);
      setProblem(null);
    } else {
      setText(capture.transcript ?? "");
      setProblem({ title: "Add an amount", body: copy.heardNoAmount(capture.transcript ?? ""), next: "fix", tone: "info" });
    }
  };

  // Opening from the Home bar brings typed words (or a voice note) along; they are read straight away.
  useEffect(() => {
    if (!addOpen) return;
    setView("form");
    if (addCapture) return fillFromCapture(addCapture);
    if (addSeed) {
      setText(addSeed);
      void read(addSeed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addOpen, addCapture]);

  // A blank card starts on the channel used last time, if it is still there. Words that name one keep theirs.
  useEffect(() => {
    if (!addOpen || form.accountId || isFilled(form) || accounts.length === 0) return;
    const last = lastAccount();
    if (last && accounts.some((a) => a.id === last)) setForm((f) => (f.accountId ? f : { ...f, accountId: last }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addOpen, accounts]);

  async function save(another: boolean) {
    if (saving) return;
    const parsed = parseNairaInput(form.amountText.replace(/\.$/, ""));
    if (!parsed.ok) return setAmountProblem({ empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[parsed.reason]);
    setAmountProblem(null);
    setSaving(true);
    try {
      const entry = await createEntry(diary.db, { type: form.type, amountKobo: parsed.kobo, occurredAt: isoFromWhen(form.when), categoryId: form.categoryId, accountId: form.accountId, note: form.note, counterparty: form.counterparty, confidence: form.confidence });
      const captureId = form.captureId;
      const account = form.accountId;
      rememberAccount(account);
      startAgain();
      if (!another) closeSheet();
      else {
        setForm((f) => ({ ...f, accountId: account })); // the next one is probably from the same place
        document.getElementById("add-top")?.scrollIntoView({ block: "start" });
      }
      void announceSaved(entry.id, { captureId });
    } catch {
      setProblem({ title: "We couldn't save that", body: "Please check the amount and try again.", next: "fix", tone: "info" });
    } finally {
      setSaving(false);
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void save(false);
  };

  const typed = parseNairaInput(form.amountText.replace(/\.$/, ""));
  const kindOf = (id: string) => list.find((c) => c.id === id)?.kind;
  const showCheck = form.uncertain || form.reasons.length > 0 || !!form.transcript || form.offline;

  return (
    <ResponsiveSheet open={addOpen} onClose={closeSheet} title={view === "category" ? copy.chooseCategory : copy.addTitle}>
      <span id="add-top" />

      {view === "category" && (
        <div className="space-y-3 pt-2">
          <CategoryGrid
            type={form.type}
            selectedId={form.categoryId}
            onPick={(id) => {
              patch({ categoryId: id });
              setView("form");
            }}
          />
          <Button size="app" type="button" variant="ghost" block onClick={() => setView("form")}>
            {copy.back}
          </Button>
        </div>
      )}

      {view === "form" && (
        <div className="space-y-4 pt-2">
          <TypeToggle value={form.type} onChange={(t) => setForm((f) => withType(f, t, kindOf))} />

          <InputTabs text={text} onText={setText} onRead={(words) => void read(words)} onCapture={fillFromCapture} reading={reading} />

          {debtHint && (
            <DebtOffer
              hint={debtHint}
              onNotDebt={() => {
                const next = held ? draftFromCapture(held) : null;
                if (next) setForm(formFromDraft(next));
                setDebtHint(null);
                setHeld(null);
              }}
            />
          )}

          {problem && (
            <div role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
              <p className="text-label-md">{problem.title}</p>
              <p>{problem.body}</p>
              {problem.next === "sign-in" && (
                <a href="/sign-in?next=%2Fapp" className="mt-2 inline-flex h-12 items-center rounded-pp-md bg-pp-brand px-4 text-label-lg text-pp-on-brand">
                  {copy.signInAgain}
                </a>
              )}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {showCheck && (
              <div role="status" className={cn("space-y-2 rounded-pp-md p-3 text-body-sm", form.uncertain || form.reasons.length > 0 || form.offline ? "bg-pp-warning-container" : "bg-muted")}>
                {form.offline && <p>{copy.offlineDraft}</p>}
                {form.transcript && (
                  <p>
                    <span className="font-semibold">{copy.heardLabel}</span> “{form.transcript}”
                  </p>
                )}
                {(form.uncertain || form.reasons.length > 0) && <p className="text-label-md">{copy.checkThis}</p>}
                {form.reasons.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5">
                    {form.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <AmountField value={form.amountText} onChange={(amountText) => patch({ amountText })} problem={amountProblem} />

            <QuickCategories type={form.type} selectedId={form.categoryId} onPick={(id) => patch({ categoryId: id })} onMore={() => setView("category")} />

            <ChannelChips accounts={accounts} selectedId={form.accountId} onPick={(accountId) => patch({ accountId })} />

            <WhenPicker when={form.when} onChange={(when) => patch({ when })} />

            <NoteField value={form.note} onChange={(note) => patch({ note })} />

            <div className="sticky bottom-0 -mx-1 space-y-2 bg-background px-1 pb-1 pt-3">
              <Button size="app" type="submit" block loading={saving}>
                {saving ? copy.saving : typed.ok ? `${copy.logIt} · ${formatNaira(typed.kobo)}` : copy.logIt}
              </Button>
              <Button size="app" type="button" variant="tonal" block disabled={saving} onClick={() => void save(true)}>
                {copy.saveAnother}
              </Button>
              {isFilled(form) && (
                <Button size="app" type="button" variant="ghost" block disabled={saving} onClick={startAgain}>
                  {copy.cancel}
                </Button>
              )}
            </div>
          </form>
          {form.type === "EXPENSE" && <PayingBackChip />}
        </div>
      )}
    </ResponsiveSheet>
  );
}
