"use client";

import { useState, type FormEvent } from "react";
import { SegmentedControl } from "@/components/segmented-control";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BusinessKind } from "@/lib/business/business-fields";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { createEntry } from "@/lib/offline-sync/outbox";
import { useBusiness } from "@/lib/queries/business";
import { blankBusinessForm, checkBusinessForm, fillFromWords, isBusinessFormFilled, withBusinessKind, type BusinessForm, type BusinessFormProblem } from "../../_lib/add/business-form";
import { useApp } from "../app-provider";
import { CostTiles, hintFor, useBusinessWords } from "./business-sheet-parts";
import { AmountField, NoteField } from "./entry-fields";
import { WhenPicker } from "./add/when-picker";
import { useAnnounceSaved } from "./use-announce-saved";

/**
 * The Add sheet for the business: tabs Sale / Cost / Capital / Taken out, ten tiles for what a cost was for, and a box that reads typed
 * words ("sold 15000", "biz ingredients 8500") with no signal needed. Like the personal sheet, it only fills a card; nothing is saved
 * until Log it, and what was typed stays if the sheet is closed by accident. It saves through the same outbox, so it works offline.
 *
 * It opens from the business screens (`openBusinessAdd`). Someone who is known to have no business (or has turned it off) gets nothing;
 * with no signal the answer is not known, so it opens, and the server ignores a business field from someone with no business.
 */
export function BusinessAddSheet() {
  const { copy, diary, businessAddOpen, closeSheet } = useApp();
  const b = useBusinessWords();
  const announceSaved = useAnnounceSaved();
  const state = useBusiness();

  const [form, setForm] = useState<BusinessForm>(() => blankBusinessForm());
  const [text, setText] = useState("");
  const [heard, setHeard] = useState<string | null>(null);
  const [problem, setProblem] = useState<BusinessFormProblem | null>(null);
  const [saveProblem, setSaveProblem] = useState(false);
  const [saving, setSaving] = useState(false);

  const patch = (changes: Partial<BusinessForm>) => setForm((f) => ({ ...f, ...changes }));
  const startAgain = (kind: BusinessKind = form.kind) => {
    setForm(blankBusinessForm(kind));
    setText("");
    setHeard(null);
    setProblem(null);
    setSaveProblem(false);
  };

  const noBusiness = !!state.data && (!state.data.business || state.data.business.paused);
  if (noBusiness) return null;

  const read = (e: FormEvent) => {
    e.preventDefault();
    const typed = text.trim();
    if (!typed) return;
    const { form: next, found } = fillFromWords(form, typed);
    setForm(next);
    setText("");
    setProblem(null);
    setHeard(checkBusinessForm(next).ok ? b.filledAll : found.amount || found.kind ? b.filledSome : b.filledNothing);
  };

  async function save(another: boolean) {
    if (saving) return;
    const checked = checkBusinessForm(form);
    if (!checked.ok) return setProblem(checked.problem);
    setProblem(null);
    setSaveProblem(false);
    setSaving(true);
    try {
      const entry = await createEntry(diary.db, checked.entry);
      const kind = form.kind;
      startAgain(kind);
      if (!another) closeSheet();
      else document.getElementById("business-add-top")?.scrollIntoView({ block: "start" });
      void announceSaved(entry.id, { label: kind === "OWNER_DRAW" ? b.savedTakenOut : undefined });
    } catch {
      setSaveProblem(true);
    } finally {
      setSaving(false);
    }
  }

  const amountProblem = problem && problem !== "category" ? { empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[problem] : null;
  const typed = parseNairaInput(form.amountText.replace(/\.$/, ""));

  return (
    <ResponsiveSheet open={businessAddOpen} onClose={closeSheet} title={b.addTitle}>
      <span id="business-add-top" />
      <div className="space-y-4 pt-2">
        <SegmentedControl<BusinessKind>
          label={b.tabsLabel}
          value={form.kind}
          onChange={(kind) => {
            setForm((f) => withBusinessKind(f, kind));
            setProblem(null);
          }}
          className="w-full [&>*]:flex-1"
          options={[["SALE", b.tabSale], ["COST", b.tabCost], ["CAPITAL_IN", b.tabCapital], ["OWNER_DRAW", b.tabTakenOut]]}
        />
        <p className="text-body-sm text-pp-ink-muted">{hintFor(b, form.kind)}</p>

        <form onSubmit={read} className="space-y-2">
          <Label htmlFor="business-text" className="text-label-md">
            {b.typeLabel}
          </Label>
          <div className="flex gap-2">
            <Input id="business-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder={b.typePlaceholder} autoComplete="off" enterKeyHint="go" className="h-12 min-w-0 flex-1 rounded-lg px-[14px] text-base" />
            <Button size="app" type="submit" variant="tonal" disabled={!text.trim()}>
              {b.typeButton}
            </Button>
          </div>
          {heard && (
            <p role="status" className="text-body-sm text-pp-ink-muted">
              {heard}
            </p>
          )}
        </form>

        {saveProblem && (
          <div role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
            {b.couldNotSave}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save(false);
          }}
          className="space-y-4"
        >
          <AmountField id="business-amount" value={form.amountText} onChange={(amountText) => patch({ amountText })} problem={amountProblem} />

          {form.kind === "COST" && (
            <CostTiles
              value={form.category}
              onPick={(category) => {
                patch({ category });
                setProblem(null);
              }}
              missing={problem === "category"}
              b={b}
            />
          )}

          <WhenPicker when={form.when} onChange={(when) => patch({ when })} />

          <NoteField value={form.note} onChange={(note) => patch({ note })} />

          <div className="sticky bottom-0 -mx-1 space-y-2 bg-background px-1 pb-1 pt-3">
            <Button size="app" type="submit" block loading={saving}>
              {saving ? copy.saving : typed.ok ? `${b.logIt} · ${formatNaira(typed.kobo)}` : b.logIt}
            </Button>
            <Button size="app" type="button" variant="tonal" block disabled={saving} onClick={() => void save(true)}>
              {b.logItAnother}
            </Button>
            {isBusinessFormFilled(form) && (
              <Button size="app" type="button" variant="ghost" block disabled={saving} onClick={() => startAgain()}>
                {b.startAgain}
              </Button>
            )}
          </div>
        </form>
      </div>
    </ResponsiveSheet>
  );
}
