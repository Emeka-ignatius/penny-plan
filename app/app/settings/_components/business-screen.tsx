"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { friendlyError } from "@/lib/messages/messages";
import { useBusiness, useCreateBusiness, useUpdateBusiness } from "@/lib/queries/business";
import { useUpdateMe } from "@/lib/queries/me";
import { useApp } from "../../_components/app-provider";
import { useCopy } from "../../_lib/use-t";
import { checkBusinessForm, NAME_MAX, todayLocal, type BusinessFormProblem } from "../_lib/business-form";
import { PageHeader, ReadProblem } from "./parts";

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
    if (!checked.ok) return setProblems(checked.problems);
    setProblems({});
    try {
      if (business) {
        await update.mutateAsync(checked.value);
        toast(b.saved, { duration: 2500 });
      } else {
        await create.mutateAsync({ name: checked.value.name, startedOn: checked.value.startedOn, ...(checked.value.openingCashKobo !== null && { openingCashKobo: checked.value.openingCashKobo }) });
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
            <Field id="business-started" label={b.startedLabel} hint={b.startedHint} problem={problemText(b, problems.startedOn)}>
              <Input id="business-started" type="date" value={startedOn} max={today} onChange={(e) => setStartedOn(e.target.value)} aria-invalid={Boolean(problems.startedOn)} aria-describedby={problems.startedOn ? "business-started-problem" : "business-started-hint"} />
            </Field>
            <Field id="business-cash" label={b.cashLabel} hint={b.cashHint} problem={problemText(b, problems.cash)}>
              <Input id="business-cash" inputMode="decimal" value={cashText} placeholder={b.cashPlaceholder} onChange={(e) => setCashText(e.target.value)} aria-invalid={Boolean(problems.cash)} aria-describedby={problems.cash ? "business-cash-problem" : "business-cash-hint"} />
            </Field>
            <Button size="app" type="submit" block loading={busy}>
              {business ? (update.isPending ? b.saving : b.save) : create.isPending ? b.turningOn : b.turnOn}
            </Button>
          </form>
        </Card>
      )}

      <p className="text-body-sm text-pp-ink-muted">{b.personalUnchanged}</p>

      {business && !paused && (
        <Button size="app" variant="outline" block loading={update.isPending} disabled={busy} onClick={() => void setPaused(true)}>
          {update.isPending ? b.turningOff : b.turnOff}
        </Button>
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
