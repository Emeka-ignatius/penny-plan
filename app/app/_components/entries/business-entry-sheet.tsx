"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SegmentedControl } from "@/components/segmented-control";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import type { BusinessKind } from "@/lib/business/business-fields";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { editEntry } from "@/lib/offline-sync/outbox";
import { blankBusinessForm, checkBusinessEdit, formFromEntry, isEditableBusinessEntry, withBusinessKind, type BusinessForm, type BusinessFormProblem } from "../../_lib/add/business-form";
import { useApp } from "../app-provider";
import { WhenPicker } from "./add/when-picker";
import { CostTiles, hintFor, useBusinessWords } from "./business-sheet-parts";
import { AmountField, NoteField } from "./entry-fields";
import { useRemoveEntry } from "./use-remove-entry";

/**
 * `?entry=<id>` for a business entry: change it or delete it. The same card as the Add sheet (tabs, tiles, day, note), filled in from the
 * entry. It saves through the same outbox, so it works with no signal, and a delete can be undone for ten seconds, like a personal one.
 * The personal entry sheet leaves business entries alone and this one leaves personal entries alone, so only one of them ever opens.
 *
 * Taking money out (a withdrawal) also has a personal side that the server keeps in step: change or delete the withdrawal and it follows.
 */
export function BusinessEntrySheet() {
  const { copy, diary, entryId, closeSheet, syncAndRefresh } = useApp();
  const b = useBusinessWords();
  const removeWithUndo = useRemoveEntry();
  const [entry, setEntry] = useState<LocalEntry | null>(null);
  const [form, setForm] = useState<BusinessForm>(() => blankBusinessForm());
  const [problem, setProblem] = useState<BusinessFormProblem | null>(null);
  const [saveProblem, setSaveProblem] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProblem(null);
    setSaveProblem(false);
    if (!entryId) return setEntry(null);
    let live = true;
    void diary.db.entries.get(entryId).then((e) => {
      if (!live) return;
      if (!isEditableBusinessEntry(e)) return setEntry(null);
      setEntry(e);
      setForm(formFromEntry(e));
    });
    return () => {
      live = false;
    };
  }, [entryId, diary.db]);

  const patch = (changes: Partial<BusinessForm>) => setForm((f) => ({ ...f, ...changes }));

  async function save() {
    if (!entry || saving) return;
    const checked = checkBusinessEdit(entry, form);
    if (!checked.ok) return setProblem(checked.problem);
    setProblem(null);
    setSaveProblem(false);
    setSaving(true);
    try {
      await editEntry(diary.db, entry.id, checked.changes);
      toast(copy.savedOnPhone, { duration: 4000 });
      closeSheet();
      await diary.refresh();
      void syncAndRefresh();
    } catch {
      setSaveProblem(true);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!entry || saving) return;
    closeSheet();
    await removeWithUndo(entry.id);
  }

  const amountProblem = problem && problem !== "category" ? { empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[problem] : null;
  const typed = parseNairaInput(form.amountText.replace(/\.$/, ""));

  return (
    <ResponsiveSheet open={!!entryId && !!entry} onClose={closeSheet} title={copy.editTitle}>
      {entry && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
          className="space-y-4 pt-2"
        >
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

          {saveProblem && (
            <div role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
              {b.couldNotSave}
            </div>
          )}

          <AmountField id="business-edit-amount" value={form.amountText} onChange={(amountText) => patch({ amountText })} problem={amountProblem} />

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
              {saving ? copy.saving : typed.ok ? `${copy.save} · ${formatNaira(typed.kobo)}` : copy.save}
            </Button>
            <Button size="app" type="button" variant="ghost" block onClick={() => void remove()} disabled={saving}>
              {copy.delete}
            </Button>
          </div>
        </form>
      )}
    </ResponsiveSheet>
  );
}
