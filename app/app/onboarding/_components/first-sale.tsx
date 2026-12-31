"use client";

import { Mic, ShieldCheck, Square } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useCopy } from "@/app/app/_lib/use-t";
import type { BusinessCategory, BusinessKind } from "@/lib/business/business-fields";
import { businessArea } from "@/lib/i18n/areas/business";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import { friendlyError } from "@/lib/messages/messages";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { createEntry } from "@/lib/offline-sync/outbox";
import { useBusiness } from "@/lib/queries/business";
import { useApp } from "../../_components/app-provider";
import { COST_TILE_ORDER } from "../../_components/business-visuals";
import { useAnnounceSaved } from "../../_components/entries/use-announce-saved";
import { blankBusinessForm, checkBusinessForm, fillFromWords } from "../../_lib/add/business-form";
import { categoryName } from "../../_lib/business-category-name";
import { canQueueBusinessEntry } from "../../_lib/business-setup";
import { draftFromCapture } from "../../_lib/draft";
import { useSpeakCapture } from "../../_lib/use-speak-capture";
import { formatElapsed } from "../../_lib/voice";
import { Pill, Problem } from "./parts";

const MAX_CHARS = 200;

/**
 * The last screen on the business paths: log one real sale (or cost). It is read on the phone, so it works with no signal. It can be
 * skipped. `onNoBusiness` sends them back if the business does not exist: nothing is ever queued for a business that is not there.
 */
export function FirstSale({ onNoBusiness }: { onNoBusiness: () => void }) {
  const copy = useCopy(onboardingArea);
  const b = useCopy(businessArea);
  const router = useRouter();
  const { lang, diary } = useApp();
  const business = useBusiness();
  const announceSaved = useAnnounceSaved();

  const [text, setText] = useState("");
  const [tab, setTab] = useState<BusinessKind | null>(null); // the toggle, once they have touched it
  const [chosen, setChosen] = useState<BusinessCategory | null>(null);
  const [spoken, setSpoken] = useState<string | null>(null); // the amount from a voice note said in words
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const speak = useSpeakCapture((capture) => {
    setText((capture.transcript ?? "").slice(0, MAX_CHARS));
    setSpoken(draftFromCapture(capture)?.amountText ?? null);
  });

  const read = fillFromWords(blankBusinessForm(tab ?? "SALE"), text);
  // Words that say capital or money taken out win: "invested 200k" must not be saved as a sale.
  const said = read.found.kind && (read.form.kind === "CAPITAL_IN" || read.form.kind === "OWNER_DRAW") ? read.form.kind : null;
  const kind: BusinessKind = said ?? tab ?? read.form.kind;
  const amountText = read.form.amountText || spoken || "";
  const category = kind === "COST" ? (chosen ?? read.form.category) : null;
  const amount = parseNairaInput(amountText);
  const kindWord = { SALE: b.kindSale, COST: b.tabCost, CAPITAL_IN: b.kindCapital, OWNER_DRAW: b.kindTakenOut }[kind];

  const done = () => router.replace("/app/business");

  async function log(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setProblem(null);
    if (!canQueueBusinessEntry(business.data)) return onNoBusiness();
    const checked = checkBusinessForm({ kind, amountText, category, when: "today", note: read.form.note });
    if (!checked.ok) return setProblem(checked.problem === "category" ? copy.costForNeeded : copy.saleNeedsAmount);
    setSaving(true);
    try {
      const entry = await createEntry(diary.db, checked.entry);
      void announceSaved(entry.id);
      done();
    } catch (error) {
      const message = friendlyError(error, lang); // what they typed stays in the box
      setProblem(`${message.title}. ${message.body}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void log(e)} className="flex flex-1 flex-col gap-5 pt-6 lg:pt-0">
      <div className="space-y-3">
        <h1 className="font-display text-display-lg">
          {copy.saleTitleLead}
          <span className="text-pp-brand-on-dark">{copy.saleTitleAccent}</span>
        </h1>
        <p className="text-body-lg text-white/80">{copy.saleHint}</p>
      </div>

      <div role="group" aria-label={copy.saleKind} className="flex gap-2">
        <Pill selected={kind === "SALE"} onClick={() => setTab("SALE")}>
          {copy.saleTab}
        </Pill>
        <Pill selected={kind === "COST"} onClick={() => setTab("COST")}>
          {copy.costTab}
        </Pill>
      </div>

      <div className="space-y-2">
        <Label htmlFor="first-sale" className="text-label-md text-white/70">
          {kind === "COST" ? copy.costLabel : copy.saleLabel}
        </Label>
        <div className="flex items-center gap-2 rounded-pp-lg border-2 border-pp-brand-on-dark bg-pp-hero p-1 pl-3 focus-within:ring-2 focus-within:ring-pp-brand-on-dark">
          <input
            id="first-sale"
            value={text}
            onChange={(e) => {
              setText(e.target.value.replace(/\s*[\r\n]+\s*/g, " ").slice(0, MAX_CHARS));
              setSpoken(null);
            }}
            placeholder={kind === "COST" ? copy.costPlaceholder : copy.salePlaceholder}
            autoComplete="off"
            enterKeyHint="go"
            className="h-12 min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-white/50"
          />
          <button type="button" onClick={() => void speak.toggle()} aria-label={copy.speak} aria-pressed={speak.state === "recording"} disabled={speak.reading} className="grid size-12 shrink-0 place-items-center rounded-full bg-pp-stage text-pp-brand-on-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark disabled:opacity-60">
            {speak.state === "recording" ? <Square aria-hidden size={18} fill="currentColor" /> : <Mic aria-hidden size={20} strokeWidth={1.75} />}
          </button>
        </div>
        {(speak.state === "recording" || speak.reading) && (
          <p role="status" aria-live="polite" className="text-body-sm font-semibold text-pp-brand-on-dark">
            {speak.state === "recording" ? formatElapsed(speak.seconds) : "…"}
          </p>
        )}
        {speak.problem && <Problem text={`${speak.problem.title}. ${speak.problem.body}`} />}
        {/* B2-FirstSale: "We read" and what the words came to, so they can check it before saving */}
        <p role="status" className="min-h-6 text-label-lg tabular-nums">
          {amount.ok && <span className="mr-2 text-label-md font-normal text-white/60">{copy.saleRead}</span>}
          {amount.ok ? [formatNaira(amount.kobo), kindWord, category ? categoryName(b, category) : null].filter(Boolean).join(" · ") : ""}
        </p>
      </div>

      {kind === "COST" && (
        <fieldset className="space-y-2">
          <legend className="text-label-md text-white/70">{copy.costFor}</legend>
          <div className="flex flex-wrap gap-2">
            {COST_TILE_ORDER.map((c) => (
              <Pill key={c} selected={category === c} onClick={() => setChosen(c)}>
                {categoryName(b, c)}
              </Pill>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-auto space-y-3 pt-4">
        {problem && <Problem text={problem} />}
        <div className="grid gap-1">
          <Button size="app" block type="submit" loading={saving}>
            {saving ? copy.logging : copy.logIt}
          </Button>
          <Button size="app" block type="button" variant="ghost" disabled={saving} onClick={done} className="text-pp-on-hero hover:bg-white/10 hover:text-pp-on-hero">
            {copy.saleSkip}
          </Button>
        </div>
        <p className="flex items-center justify-center gap-2 text-center text-body-sm text-white/60">
          <ShieldCheck aria-hidden size={16} strokeWidth={1.75} className="shrink-0" />
          {copy.trust}
        </p>
      </div>
      {speak.dialog}
    </form>
  );
}
