"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { useApp } from "@/app/app/_components/app-provider";
import { businessArea } from "@/lib/i18n/areas/business";
import { isDrawTwin } from "@/lib/business/business-fields";
import { useCategories } from "@/lib/queries/categories";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { editEntry } from "@/lib/offline-sync/outbox";
import { parseNairaInput } from "@/lib/money";
import { CategoryGrid } from "./category-grid";
import { AmountField, CategoryChip, NoteField, TypeToggle } from "./entry-fields";
import { useRemoveEntry } from "./use-remove-entry";
import { useCopy } from "@/app/app/_lib/use-t";

type Step = "edit" | "category";

// Loaded only when such an entry is opened.
const LinkedToDebt = dynamic(() => import("./linked-to-debt"), { ssr: false });
const DrawTwinView = dynamic(() => import("./draw-twin-view"), { ssr: false });

/** `?entry=<id>`: change or delete one entry. A delete can be undone for ten seconds. */
export function EntrySheet() {
  const { copy, diary, entryId, closeSheet, syncAndRefresh } = useApp();
  const removeWithUndo = useRemoveEntry();
  const businessCopy = useCopy(businessArea);
  const { list, nameOf } = useCategories();
  const [entry, setEntry] = useState<LocalEntry | null>(null);
  const [step, setStep] = useState<Step>("edit");
  const [amountText, setAmountText] = useState("");
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [amountProblem, setAmountProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStep("edit");
    setAmountProblem(null);
    if (!entryId) return setEntry(null);
    void diary.db.entries.get(entryId).then((e) => {
      // This sheet is for personal entries: a business entry is opened from the business screens, never here.
      if (!e || e.deleted || e.businessKind) return setEntry(null);
      setEntry(e);
      setAmountText(String(e.amountKobo / 100));
      setType(e.type);
      setCategoryId(e.categoryId);
      setNote(e.note ?? "");
    });
  }, [entryId, diary.db]);

  const changeType = (t: "EXPENSE" | "INCOME") => {
    setType(t);
    // A category belongs to one kind of entry; keep it only if it still fits.
    if (list.find((c) => c.id === categoryId)?.kind !== t) setCategoryId(null);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!entry || saving) return;
    const parsed = parseNairaInput(amountText);
    if (!parsed.ok) return setAmountProblem({ empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[parsed.reason]);
    setSaving(true);
    try {
      await editEntry(diary.db, entry.id, { type, amountKobo: parsed.kobo, categoryId, note });
      toast(copy.savedOnPhone, { duration: 4000 });
      closeSheet();
      await diary.refresh();
      void syncAndRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!entry) return;
    closeSheet();
    await removeWithUndo(entry.id);
  }

  return (
    <ResponsiveSheet open={!!entryId && !!entry} onClose={closeSheet} title={entry && isDrawTwin(entry) ? businessCopy.twinTitle : step === "category" ? copy.chooseCategory : copy.editTitle}>
      {/* the personal side of a business withdrawal follows the withdrawal: shown, never edited here */}
      {entry && isDrawTwin(entry) && <DrawTwinView entry={entry} onClose={closeSheet} />}
      {entry && !isDrawTwin(entry) && step === "edit" && (
        <form onSubmit={save} className="space-y-4 pt-2">
          <TypeToggle value={type} onChange={changeType} />
          <AmountField value={amountText} onChange={setAmountText} problem={amountProblem} />
          {entry.debtId ? <LinkedToDebt debtId={entry.debtId} /> : <CategoryChip categoryId={categoryId} name={nameOf(categoryId)} type={type} onClick={() => setStep("category")} />}
          <NoteField value={note} onChange={setNote} />
          <div className="grid gap-2">
            <Button size="app" type="submit" block loading={saving}>
              {saving ? copy.saving : copy.save}
            </Button>
            <Button size="app" type="button" variant="ghost" block onClick={() => void remove()} disabled={saving}>
              {copy.delete}
            </Button>
          </div>
        </form>
      )}
      {entry && !isDrawTwin(entry) && step === "category" && (
        <div className="space-y-3 pt-2">
          <CategoryGrid
            type={type}
            selectedId={categoryId}
            onPick={(id) => {
              setCategoryId(id);
              setStep("edit");
            }}
          />
          <Button size="app" type="button" variant="ghost" block onClick={() => setStep("edit")}>
            {copy.back}
          </Button>
        </div>
      )}
    </ResponsiveSheet>
  );
}
