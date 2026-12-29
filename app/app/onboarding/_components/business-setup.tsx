"use client";

import { ShieldCheck } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useCopy } from "@/app/app/_lib/use-t";
import { BUSINESS_SELLS, type BusinessSells } from "@/lib/business/business-sells";
import { businessArea } from "@/lib/i18n/areas/business";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import { formatNaira, parseNairaInput } from "@/lib/money";
import { friendlyError } from "@/lib/messages/messages";
import { createEntry } from "@/lib/offline-sync/outbox";
import { useBusiness, useCreateBusiness } from "@/lib/queries/business";
import { useApp } from "../../_components/app-provider";
import { capitalEntry, finishBusinessSetup } from "../../_lib/business-setup";
import { checkBusinessForm, NAME_MAX, todayLocal, type BusinessFormProblem } from "../../settings/_lib/business-form";
import { ActionBar, Pill, Problem } from "./parts";

/** Quick picks for the money put in, in naira. */
const CHIPS = [50_000, 100_000, 250_000, 500_000];
const FIELD = "h-[52px] rounded-pp-md border-2 border-white/10 bg-pp-hero px-4 text-body-lg text-pp-on-hero placeholder:text-white/50 focus-visible:border-pp-brand-on-dark";

interface Props {
  eyebrow: ReactNode;
  back: ReactNode;
  /** for a business-only person, saving this screen is what finishes setup; null when more screens follow */
  stamp: (() => Promise<unknown>) | null;
  /** told the name as it is typed, for the preview on a wide screen */
  onName?: (name: string) => void;
  onDone: () => void;
}

/**
 * "Your business", screen 2 on the business paths (B2-SetupBusiness): a name, what it sells (REQUIRED: Continue waits for it, Other is
 * the way out), the day it started, and optionally the money put in (or "Skip, add it later"). It needs a
 * connection, because the business has to exist on the server before anything can be logged to it. Nothing typed is ever cleared.
 */
export function BusinessSetup({ eyebrow, back, stamp, onName, onDone }: Props) {
  const copy = useCopy(onboardingArea);
  const b = useCopy(businessArea);
  const { lang, diary, syncAndRefresh } = useApp();
  const state = useBusiness();
  const create = useCreateBusiness();
  const business = state.data?.business ?? null;

  const [today] = useState(() => todayLocal());
  const [name, setName] = useState("");
  const [startedOn, setStartedOn] = useState(today);
  const [moneyText, setMoneyText] = useState("");
  const [sells, setSells] = useState<BusinessSells | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const capitalSaved = useRef(false); // a second press must not add the money twice

  const fieldProblem = (p: BusinessFormProblem) =>
    ({ "name-short": b.nameShort, "name-long": b.nameLong, "day-missing": b.dayMissing, "day-future": b.dayFuture, "cash-unreadable": b.cashUnreadable, "cash-zero": b.cashZero, "cash-too-big": b.cashTooBig })[p];

  async function submit(e: FormEvent, skipMoney = false) {
    e.preventDefault();
    if (busy) return;
    setProblem(null);
    if (!business && !sells) return setProblem(copy.bizSellsNeeded);

    let capital: ReturnType<typeof capitalEntry> | null = null;
    let checked: { name: string; startedOn: string; sells: BusinessSells } | null = null;
    if (!business) {
      const result = checkBusinessForm({ name, startedOn, cashText: "" }, today);
      if (!result.ok) return setProblem(fieldProblem(Object.values(result.problems)[0]!));
      checked = { name: result.value.name, startedOn: result.value.startedOn, sells: sells! };
    }
    if (!skipMoney && moneyText.trim() && !capitalSaved.current) {
      const money = parseNairaInput(moneyText);
      if (!money.ok && money.reason !== "empty") return setProblem(money.reason === "zero" ? b.cashZero : money.reason === "too-big" ? b.cashTooBig : b.cashUnreadable);
      if (money.ok) capital = capitalEntry(money.kobo, business?.startedOn ?? startedOn);
    }

    setBusy(true);
    try {
      const outcome = await finishBusinessSetup({
        online: diary.online,
        exists: !!business,
        create: () => create.mutateAsync({ name: checked!.name, startedOn: checked!.startedOn, sells: checked!.sells }),
        capital,
        queue: async (entry) => {
          await createEntry(diary.db, entry);
          capitalSaved.current = true;
          void diary.refresh();
          void syncAndRefresh(); // the business exists now, so it can go straight away
        },
        stamp,
      });
      if (outcome === "done") return onDone(); // stays busy: this screen is on its way out
      setProblem(copy.bizNeedsConnection);
      setBusy(false);
    } catch (error) {
      // What they typed stays in the boxes. It may already exist (made on another phone), so ask again.
      void state.refetch();
      const message = friendlyError(error, lang);
      setProblem(`${message.title}. ${message.body}`);
      setBusy(false);
    }
  }

  if (state.isLoading) return <Skeleton aria-busy="true" className="mt-6 h-96 rounded-pp-lg bg-white/10" />;

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-1 flex-col gap-4 pt-6 lg:gap-5 lg:pt-0">
      <div className="space-y-2 lg:space-y-3">
        <div>
          {eyebrow}
          <h1 className="font-display text-headline-lg lg:text-display-lg">{business && !busy ? copy.bizAlready(business.name) : copy.bizTitle}</h1>
        </div>
        {!business && <p className="text-body-md text-white/80 lg:text-body-lg">{copy.bizHint}</p>}
      </div>

      {(!business || busy) && (
        <>
          <div className="space-y-2">
            <Label htmlFor="biz-name" className="text-label-md text-white/80">
              {copy.bizName}
            </Label>
            <Input id="biz-name" value={name} onChange={(e) => { setName(e.target.value); onName?.(e.target.value); }} maxLength={NAME_MAX + 20} autoComplete="organization" placeholder={copy.bizNamePlaceholder} className={FIELD} />
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-label-md text-white/80">{copy.bizSells}</legend>
            {/* one of seven, required: Continue waits for it, and Other is the way out (owner, 29 Dec 2026) */}
            <div role="group" aria-label={copy.bizSells} className="flex flex-wrap gap-2">
              {BUSINESS_SELLS.map((v) => (
                <Pill key={v} selected={sells === v} onClick={() => { setSells(v); setProblem(null); }} className="px-4">
                  {b.sellsNames[v]}
                </Pill>
              ))}
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="biz-started" className="text-label-md text-white/80">
              {copy.bizStarted}
            </Label>
            <Input id="biz-started" type="date" value={startedOn} max={today} onChange={(e) => setStartedOn(e.target.value)} className={`${FIELD} [color-scheme:dark]`} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="biz-money" className="text-label-md text-white/80">
              {copy.bizMoney}
            </Label>
            <Input id="biz-money" inputMode="decimal" value={moneyText} onChange={(e) => setMoneyText(e.target.value)} placeholder={copy.bizMoneyPlaceholder} aria-describedby="biz-money-hint" className={FIELD} />
            {/* one row, even on a small phone: short labels, and colour rather than a tick shows the pick */}
            <div className="grid grid-cols-4 gap-2">
              {CHIPS.map((naira) => (
                <Pill key={naira} selected={moneyText === String(naira)} onClick={() => setMoneyText(moneyText === String(naira) ? "" : String(naira))} className="justify-center px-1 [&>svg]:hidden">
                  {formatNaira(naira * 100).replace(",000", "k")}
                </Pill>
              ))}
            </div>
            <p id="biz-money-hint" className="text-body-sm text-white/60">
              {copy.bizMoneyHint}
            </p>
            <button type="button" disabled={busy || (!business && !sells)} onClick={(e) => { setMoneyText(""); void submit(e, true); }} className="min-h-touch text-label-lg text-pp-brand-on-dark underline-offset-4 hover:underline disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark">
              {copy.bizMoneySkip}
            </button>
          </div>
        </>
      )}

      <p className="flex items-start gap-2 text-body-sm text-white/60">
        <ShieldCheck aria-hidden size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        {copy.bizTrust}
      </p>

      <ActionBar>
        {problem && <Problem text={problem} />}
        <div className="lg:flex lg:items-center lg:justify-between">
          {back}
          <Button size="app" block type="submit" loading={busy} disabled={!business && !sells} className="lg:w-auto lg:px-10">
            {busy ? copy.saving : copy.continue}
          </Button>
        </div>
      </ActionBar>
    </form>
  );
}
