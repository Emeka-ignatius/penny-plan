"use client";

import { Check, Mic, Sparkle, Square } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { SegmentedControl } from "@/components/segmented-control";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BusinessKind } from "@/lib/business/business-fields";
import { COST_OF_GOODS } from "@/lib/business/business-math";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { createEntry } from "@/lib/offline-sync/outbox";
import { useAccountList } from "@/lib/queries/accounts";
import { useBusiness } from "@/lib/queries/business";
import { cn } from "@/lib/utils";
import { applyWords, blankBusinessForm, checkBusinessForm, withBusinessKind, type BusinessForm, type BusinessFormProblem } from "../../_lib/add/business-form";
import { useMyBusiness } from "../../_lib/use-my-business";
import { useSpeakCapture } from "../../_lib/use-speak-capture";
import { formatElapsed } from "../../_lib/voice";
import { homeFigures } from "../../business/_lib/business-home";
import { recentItems, saleItemChips, sameItem } from "../../business/_lib/screens";
import { useBusinessEntries } from "../../business/_lib/use-business-entries";
import { kindTitle } from "../../business/_components/business-entry-line";
import { useApp } from "../app-provider";
import { BusinessIcon, KIND_VISUALS } from "../business-visuals";
import { ChoiceChips, CostTiles, InfoNote, NewItemChip, WhenRow, hintFor, saveLabelFor, useBusinessWords } from "./business-sheet-parts";
import { useAnnounceSaved } from "./use-announce-saved";

interface Draft {
  form: BusinessForm;
  /** the words box */
  text: string;
  /** the card as it was before the words touched it (see `applyWords`); null while the box is empty */
  base: BusinessForm | null;
  /** the amount came from the words (the "✓ Filled in from your words" line) */
  filled: boolean;
}
const blank = (kind: BusinessKind = "SALE"): Draft => ({ form: blankBusinessForm(kind), text: "", base: null, filled: false });

/** "12500" as the box shows it after the words filled it: "12,500". */
const grouped = (amount: string): string => {
  const read = parseNairaInput(amount);
  return read.ok ? formatNaira(read.kobo).replace(/^-?₦/, "") : amount;
};

/**
 * "Add to your business" (B1-AddSale, -AddCost, -AddCapital, -AddDraw), as the phone app draws it: Sale · Cost · Put in · Took out, a
 * words box that fills the card as you type ("sold 5 jollof packs 12500", no signal needed) with the mic beside it on Sale and Cost,
 * the amount, then what the tab asks (what was sold, the cost tiles, where the money came from, what it was taken for), how it was paid,
 * the day, and one "Save sale" button. Nothing is saved until then; the entry goes through the same outbox, so it works offline. The
 * toast says "Sale ₦12,500 saved" with Undo. What was typed stays if the sheet is closed by accident.
 *
 * "What was sold" shows the person's recent items first, then the suggestions for what the business sells, with "+ New item" always
 * there. Someone known to have no business (or who turned it off) gets nothing; with no signal the answer is not known, so it opens.
 */
export function BusinessAddSheet() {
  const { copy, businessAddOpen, businessAddSeed, closeSheet, diary } = useApp();
  const b = useBusinessWords();
  const announceSaved = useAnnounceSaved();
  const state = useBusiness();
  const my = useMyBusiness();
  const accounts = useAccountList();
  const { entries } = useBusinessEntries();

  const [draft, setDraft] = useState<Draft>(() => blank());
  const [problem, setProblem] = useState<BusinessFormProblem | null>(null);
  const [saveProblem, setSaveProblem] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newItem, setNewItem] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  const typeWords = (text: string) =>
    setDraft((d) => {
      const base = d.base ?? d.form;
      if (!text.trim()) return { ...d, text, base: null, form: base, filled: false };
      const read = applyWords(base, text);
      return { ...d, text, base, form: read.form, filled: read.filledAmount };
    });

  const speak = useSpeakCapture((capture) => {
    const heard = capture.transcript?.trim() || [capture.draft.note?.trim(), capture.draft.amountKobo ? String(capture.draft.amountKobo / 100) : ""].filter(Boolean).join(" ");
    if (heard) typeWords(heard.slice(0, 200));
  });

  // Opened from the Home's box (words typed there) or its mic: read the words, or start listening (the tap was the person's own).
  const seen = useRef(0);
  useEffect(() => {
    if (!businessAddOpen || businessAddSeed.n === seen.current) return;
    seen.current = businessAddSeed.n;
    setNow(new Date());
    if (businessAddSeed.text) typeWords(businessAddSeed.text.slice(0, 200));
    if (businessAddSeed.speak && speak.state !== "recording") void speak.toggle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessAddOpen, businessAddSeed]);

  const items = useMemo(() => recentItems(entries), [entries]);
  const figures = useMemo(() => homeFigures(entries, null), [entries]);
  const sells = my.status === "on" ? (my.business.sells ?? null) : null;

  const noBusiness = !!state.data && (!state.data.business || state.data.business.paused);
  if (noBusiness) return null;

  const form = draft.form;
  const kind = form.kind;
  /** A choice made on the card: it changes the card, and the card the words start from, so the next word keeps it. */
  const patch = (changes: Partial<BusinessForm>) => setDraft((d) => ({ ...d, form: { ...d.form, ...changes }, base: d.base ? { ...d.base, ...changes } : null, filled: "amountText" in changes ? false : d.filled }));
  const setKind = (next: BusinessKind) => {
    setProblem(null);
    setNewItem(null);
    setDraft((d) => ({ ...d, form: { ...withBusinessKind(d.form, next), note: d.form.kind === next ? d.form.note : "" }, base: d.base ? { ...withBusinessKind(d.base, next), note: "" } : null }));
  };

  async function save() {
    if (saving) return;
    const checked = checkBusinessForm(form);
    if (!checked.ok) return setProblem(checked.problem);
    setProblem(null);
    setSaveProblem(false);
    setSaving(true);
    try {
      const entry = await createEntry(diary.db, checked.entry);
      setDraft(blank(kind));
      setNewItem(null);
      closeSheet();
      void announceSaved(entry.id, { label: b.savedToast(kindTitle(b, checked.entry), formatNaira(checked.entry.amountKobo)) });
    } catch {
      setSaveProblem(true); // what was typed stays on the card
    } finally {
      setSaving(false);
    }
  }

  const amountProblem = problem && problem !== "category" ? { empty: copy.noAmount, unreadable: copy.amountUnreadable, zero: copy.amountZero, "too-big": copy.amountTooBig }[problem] : null;
  const typed = parseNairaInput(form.amountText.replace(/\.$/, ""));
  const example = { SALE: b.exampleSale, COST: b.exampleCost, CAPITAL_IN: b.examplePutIn, OWNER_DRAW: b.exampleTookOut }[kind];
  const withMic = kind === "SALE" || kind === "COST";
  const recording = speak.state === "recording";
  const amountLabel = kind === "CAPITAL_IN" ? b.putInAmountLabel : b.amountLabel;

  // Sale: "What was sold". The item is what the sale is called (its note).
  const itemChips = kind === "SALE" ? saleItemChips({ current: form.note, recent: items, sells }) : [];
  const pickNote = (value: string) => patch({ note: sameItem(form.note, value) ? "" : value });
  // Put in: what the business still has to earn back after this one.
  const left = figures.allTime ? Math.max(0, figures.allTime.capitalInKobo - (figures.allTime.earnedBackKobo ?? 0)) : null;
  const afterThis = left !== null && typed.ok ? formatNaira(left + typed.kobo) : null;

  return (
    <ResponsiveSheet open={businessAddOpen} onClose={closeSheet} title={b.addTitle}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        noValidate
        className="space-y-2.5 pt-2"
      >
        <SegmentedControl<BusinessKind> label={b.tabsLabel} value={kind} onChange={setKind} className="w-full [&>*]:flex-1" options={[["SALE", b.tabSale], ["COST", b.tabCost], ["CAPITAL_IN", b.tabCapital], ["OWNER_DRAW", b.tabTakenOut]]} />
        <p className="text-body-sm text-pp-ink-muted">{hintFor(b, kind)}</p>

        <div>
          <div className="flex min-h-14 items-center gap-2.5 rounded-pp-lg border border-pp-outline bg-pp-surface py-1 pl-3.5 pr-1 focus-within:ring-2 focus-within:ring-pp-brand dark:border-pp-input-border">
            <Sparkle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-pp-brand" fill="currentColor" fillOpacity={0.2} />
            <label htmlFor="business-words" className="sr-only">
              {b.typeLabel}
            </label>
            <input
              id="business-words"
              value={draft.text}
              onChange={(e) => typeWords(e.target.value.replace(/\s*[\r\n]+\s*/g, " ").slice(0, 200))}
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              placeholder={example}
              autoComplete="off"
              enterKeyHint="done"
              className="h-12 min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-pp-ink-subtle"
            />
            {withMic && (
              <button
                type="button"
                onClick={() => void speak.toggle()}
                disabled={speak.reading}
                aria-label={recording ? b.stopSpeaking : b.speakInstead}
                aria-pressed={recording}
                className={cn("grid size-12 shrink-0 place-items-center rounded-pp-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand disabled:opacity-60", recording ? "bg-pp-brand text-pp-on-brand" : "bg-pp-brand-container text-pp-on-brand-container")}
              >
                {recording ? <Square aria-hidden size={18} fill="currentColor" /> : <Mic aria-hidden size={22} strokeWidth={1.75} />}
              </button>
            )}
          </div>
          {(recording || speak.reading) && (
            <p role="status" aria-live="polite" className="pp-num mt-1 text-body-sm text-pp-ink-muted">
              {speak.reading ? copy.readingVoice : copy.listening(formatElapsed(speak.seconds))}
            </p>
          )}
          {speak.problem && (
            <div role="status" className="mt-2 rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
              <p className="text-label-md">{speak.problem.title}</p>
              <p>{speak.problem.body}</p>
            </div>
          )}
        </div>

        {saveProblem && (
          <p role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
            {b.couldNotSave}
          </p>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="business-amount" className="text-label-md">
              {amountLabel}
            </label>
            {draft.filled && draft.text.trim() && (
              <span role="status" className="flex items-center gap-1 text-label-md text-pp-income">
                <Check aria-hidden size={16} strokeWidth={1.75} />
                {b.filledFromWords}
              </span>
            )}
          </div>
          <Input
            id="business-amount"
            inputMode="decimal"
            value={draft.filled && draft.text.trim() ? grouped(form.amountText) : form.amountText}
            onChange={(e) => patch({ amountText: e.target.value })}
            aria-invalid={!!amountProblem}
            aria-describedby={amountProblem ? "business-amount-problem" : undefined}
            className={cn("pp-num h-14 rounded-pp-md px-3.5 text-headline-lg font-bold", amountProblem && "border-pp-error bg-pp-error-container")}
          />
          {amountProblem && (
            <p id="business-amount-problem" role="alert" className="mt-1 text-body-sm text-pp-error">
              {amountProblem}
            </p>
          )}
        </div>

        {kind === "SALE" && (
          <ChoiceChips
            id="business-item"
            label={b.whatSold}
            options={itemChips.map((i) => ({ key: i, label: i }))}
            selected={itemChips.find((i) => sameItem(i, form.note)) ?? null}
            onPick={pickNote}
            extra={newItem === null ? <NewItemChip label={b.newItem} onClick={() => setNewItem("")} /> : null}
          />
        )}
        {kind === "SALE" && newItem !== null && (
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <label htmlFor="business-new-item" className="text-label-md">
                {b.newItemLabel}
              </label>
              <Input
                id="business-new-item"
                autoFocus
                value={newItem}
                maxLength={30}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  if (newItem.trim()) patch({ note: newItem.trim() });
                  setNewItem(null);
                }}
                className="h-12 rounded-pp-md"
              />
            </div>
            <Button
              type="button"
              size="app"
              variant="tonal"
              disabled={!newItem.trim()}
              onClick={() => {
                patch({ note: newItem.trim() });
                setNewItem(null);
              }}
            >
              {b.newItemAdd}
            </Button>
          </div>
        )}

        {kind === "COST" && (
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
        {kind === "COST" && form.category && (COST_OF_GOODS.has(form.category) ? <InfoNote lead={b.cogsLead}>{b.cogsBody}</InfoNote> : <InfoNote lead={b.runningLead}>{b.runningBody}</InfoNote>)}

        {kind === "CAPITAL_IN" && (
          <>
            <ChoiceChips id="business-source" label={b.sourceLabel} options={b.sources.map((x) => ({ key: x, label: x }))} selected={b.sources.find((x) => sameItem(x, form.note)) ?? null} onPick={pickNote} />
            <InfoNote lead={b.putInLead}>{afterThis ? b.putInBody(afterThis) : b.putInBodyPlain}</InfoNote>
          </>
        )}

        {kind === "OWNER_DRAW" && (
          <>
            <ChoiceChips id="business-why" label={b.drawWhyLabel} options={b.drawWhy.map((x) => ({ key: x, label: x }))} selected={b.drawWhy.find((x) => sameItem(x, form.note)) ?? null} onPick={pickNote} />
            <section aria-labelledby="business-twin" className="space-y-1.5">
              <h3 id="business-twin" className="text-label-md">
                {b.drawAlsoTitle}
              </h3>
              <div className="flex items-center gap-3 rounded-pp-lg border border-pp-outline px-4 py-3">
                <BusinessIcon visual={KIND_VISUALS.SALE} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="truncate text-body-md font-semibold">{b.drawTwinTitle}</span>
                    <span className="shrink-0 text-label-sm font-normal text-pp-ink-subtle">{b.drawTwinChannel}</span>
                  </span>
                </span>
                <span className="pp-num shrink-0 text-label-lg font-semibold text-pp-income">+{formatNaira(typed.ok ? typed.kobo : 0)}</span>
              </div>
            </section>
            <InfoNote>{b.drawNote}</InfoNote>
          </>
        )}

        {accounts.length > 0 && (
          <ChoiceChips
            id="business-paid"
            label={kind === "SALE" ? b.howTheyPaid : b.howYouPaid}
            options={accounts.map((a) => ({ key: a.id, label: a.name }))}
            selected={form.accountId ?? null}
            onPick={(id) => patch({ accountId: form.accountId === id ? null : id })}
          />
        )}

        <WhenRow when={form.when} onChange={(when) => patch({ when })} b={b} now={now} />

        <div className="sticky bottom-0 -mx-1 bg-background px-1 pb-1 pt-2">
          <Button size="app" type="submit" block loading={saving}>
            {saving ? copy.saving : saveLabelFor(b, kind)}
          </Button>
          <p className="mt-2 text-center text-label-sm font-normal text-pp-ink-subtle">{b.onlyYou}</p>
        </div>
      </form>
      {speak.dialog}
    </ResponsiveSheet>
  );
}
