"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import type { BusinessSells } from "@/lib/business/business-sells";
import { businessArea } from "@/lib/i18n/areas/business";
import { friendlyError } from "@/lib/messages/messages";
import { businessSells, useBusiness, useCreateBusiness, useUpdateBusiness } from "@/lib/queries/business";
import { useUpdateMe } from "@/lib/queries/me";
import { useApp } from "../../_components/app-provider";
import { SellsPicker } from "../../_components/sells-picker";
import { useCopy } from "../../_lib/use-t";
import { checkBusinessForm, NAME_MAX, todayLocal, type BusinessFormProblem } from "../_lib/business-form";
import { PageHeader, ReadProblem } from "./parts";
import { UseForCard } from "./use-for-card";

type Words = ReturnType<typeof useBusinessCopy>;
const useBusinessCopy = () => useCopy(businessArea);

const problemText = (b: Words, problem: BusinessFormProblem | undefined): string | null =>
  problem
    ? { "name-short": b.nameShort, "name-long": b.nameLong, "day-missing": b.dayMissing, "day-future": b.dayFuture, "cash-unreadable": b.cashUnreadable, "cash-zero": b.cashZero, "cash-too-big": b.cashTooBig }[problem]
    : null;

/**
 * "I run a business": turn Business mode on (a name, the day you started, and optionally the cash the business has now), change those,
 * and turn it off and on again. Turning it off hides the business screens and keeps every entry. Only people on a server that has
 * Business mode switched on ever get here; anyone else is sent back to Settings.
 */
export function BusinessScreen() {
  const b = useBusinessCopy();
  const router = useRouter();
  const { lang } = useApp();
  const state = useBusiness();
  const create = useCreateBusiness();
  const update = useUpdateBusiness();
  const updateMe = useUpdateMe();
  const business = state.data?.business ?? null;

  const [name, setName] = useState("");
  const [startedOn, setStartedOn] = useState("");
  const [cashText, setCashText] = useState("");
  const [sells, setSells] = useState<BusinessSells | null>(null);
  const [sellsMissing, setSellsMissing] = useState(false);
  const [problems, setProblems] = useState<Partial<Record<"name" | "startedOn" | "cash", BusinessFormProblem>>>({});
  const today = useMemo(() => todayLocal(), []);

  // Fill the boxes from the saved business once; after that the person's typing is never overwritten.
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    if (!state.data || filled) return;
    setFilled(true);
    setName(business?.name ?? "");
    setStartedOn(business?.startedOn ?? today);
    setCashText(business?.openingCashKobo != null ? String(business.openingCashKobo / 100) : "");
    setSells(businessSells(business));
  }, [state.data, business, filled, today]);

  // A server without Business mode has nothing to show here.
  useEffect(() => {
    if (state.data && !state.data.available) router.replace("/app/settings");
  }, [state.data, router]);

  if (state.isPending || (state.data && !state.data.available)) return <Skeleton aria-busy="true" aria-label="Loading" className="h-96 rounded-pp-lg" />;
  if (state.isError || !state.data) return <ReadProblem error={state.error} onRetry={() => void state.refetch()} retrying={state.isFetching} />;

  const paused = business?.paused ?? false;
  const busy = create.isPending || update.isPending;

  const problem = (error: unknown) => {
    // The boxes keep what was typed; say what happened and what to do.
    const message = friendlyError(error, lang);
    toast(message.title, { description: message.body });
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const checked = checkBusinessForm({ name, startedOn, cashText }, today);
    // What you sell is required to turn it on (owner, 29 Dec 2026). A business from before the question may save without it.
    const needSells = !sells && !business;
    setSellsMissing(needSells);
    if (!checked.ok) return setProblems(checked.problems);
    setProblems({});
    if (needSells) return;
    try {
      if (business) {
        await update.mutateAsync({ ...checked.value, ...(sells && { sells }) });
        toast(b.saved, { duration: 2500 });
      } else {
        await create.mutateAsync({ name: checked.value.name, startedOn: checked.value.startedOn, sells: sells as BusinessSells, ...(checked.value.openingCashKobo !== null && { openingCashKobo: checked.value.openingCashKobo }) });
        toast(b.turnedOn, { duration: 3000 });
        // They came from "What I use PennyPlan for": the answer is saved now that the business exists.
        const use = new URLSearchParams(window.location.search).get("use");
        if (use === "BUSINESS" || use === "BOTH") await updateMe.mutateAsync({ useFor: use });
      }
    } catch (error) {
      problem(error);
    }
  }

  async function setPaused(next: boolean) {
    if (busy) return;
    try {
      await update.mutateAsync({ paused: next });
      toast(next ? b.turnedOffNote : b.turnedOnAgain, { duration: 5000 });
    } catch (error) {
      problem(error);
    }
  }

  return (
    <main className="space-y-5">
      <PageHeader title={b.title} intro={b.intro} />

      {paused ? (
        <Card className="space-y-4 rounded-pp-lg p-4 shadow-none">
          <p className="text-body-md">{b.turnedOffNote}</p>
          <Button size="app" block loading={update.isPending} onClick={() => void setPaused(false)}>
            {update.isPending ? b.turningOnAgain : b.turnOnAgain}
          </Button>
        </Card>
      ) : (
        <Card className="rounded-pp-lg p-4 shadow-none">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field id="business-name" label={b.nameLabel} problem={problemText(b, problems.name)}>
              <Input id="business-name" value={name} maxLength={NAME_MAX + 20} placeholder={b.namePlaceholder} autoComplete="organization" onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(problems.name)} aria-describedby={problems.name ? "business-name-problem" : undefined} />
            </Field>
            <div className="space-y-2">
              <p id="business-sells" className="text-label-md">
                {b.sellsLabel}
              </p>
              <SellsPicker
                value={sells}
                onPick={(v) => {
                  setSells(v);
                  setSellsMissing(false);
                }}
                b={b}
                labelId="business-sells"
                missing={sellsMissing}
              />
              <p role={sellsMissing ? "alert" : undefined} className={sellsMissing ? "text-body-sm text-pp-warning" : "text-body-sm text-pp-ink-muted"}>
                {sellsMissing ? b.sellsNeeded : b.sellsHint}
              </p>
            </div>
            <Field id="business-started" label={b.startedLabel} hint={b.startedHint} problem={problemText(b, problems.startedOn)}>
              <Input id="business-started" type="date" value={startedOn} max={today} onChange={(e) => setStartedOn(e.target.value)} aria-invalid={Boolean(problems.startedOn)} aria-describedby={problems.startedOn ? "business-started-problem" : "business-started-hint"} />
            </Field>
            <Field id="business-cash" label={b.cashLabel} hint={b.cashHint} problem={problemText(b, problems.cash)}>
              <Input id="business-cash" inputMode="decimal" value={cashText} placeholder={b.cashPlaceholder} onChange={(e) => setCashText(e.target.value)} aria-invalid={Boolean(problems.cash)} aria-describedby={problems.cash ? "business-cash-problem" : "business-cash-hint"} />
            </Field>
            <Button size="app" type="submit" block loading={busy} disabled={!business && !sells}>
              {business ? (update.isPending ? b.saving : b.save) : create.isPending ? b.turningOn : b.turnOn}
            </Button>
          </form>
        </Card>
      )}

      <p className="text-body-sm text-pp-ink-muted">{b.personalUnchanged}</p>

      {business && !paused && <UseForCard />}

      {business && !paused && (
        <Card className="overflow-hidden rounded-pp-lg shadow-none">
          <button type="button" disabled={busy} aria-busy={update.isPending} onClick={() => void setPaused(true)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-pp-sunken disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand">
            <span className="min-w-0 flex-1">
              <span className="block text-label-lg">{update.isPending ? b.turningOff : b.turnOff}</span>
              <span className="mt-0.5 block text-body-sm text-pp-ink-muted">{b.turnOffHint}</span>
            </span>
            <ChevronRight aria-hidden size={20} strokeWidth={1.75} className="shrink-0 text-pp-ink-subtle" />
          </button>
        </Card>
      )}
    </main>
  );
}

/** A labelled box with an optional line of help under it, and a kind note when it needs another look. */
function Field({ id, label, hint, problem, children }: { id: string; label: string; hint?: string; problem: string | null; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-label-md">
        {label}
      </Label>
      {children}
      {problem ? (
        <p id={`${id}-problem`} role="alert" className="text-body-sm text-pp-ink-muted">
          {problem}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-body-sm text-pp-ink-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
