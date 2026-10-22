"use client";

import { Banknote, CalendarDays, Check, Plus, Sun, TrendingUp, type LucideIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { friendlyError } from "@/lib/messages/messages";
import { onboardingCopy as copy } from "@/lib/messages/onboarding-copy";
import { useAccountActions, useAccounts } from "@/lib/queries/accounts";
import { useMe, useUpdateMe, type MeChanges } from "@/lib/queries/me";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { CHANNELS, channelsToCreate, customChannel, isCustom, isPicked, needsOnboarding, withChannel, withoutChannel, type Channel } from "../../_lib/onboarding";
import { FirstSpend } from "./first-spend";
import { FOCUS, Header, Pill, Problem, Tile } from "./parts";

type Language = NonNullable<MeChanges["language"]>;
type Income = NonNullable<MeChanges["incomePattern"]>;

const LANGUAGES = ["EN", "PCM", "YO", "IG", "HA"] as const satisfies readonly Language[];
const INCOME: { value: Income; icon: LucideIcon }[] = [
  { value: "DAILY", icon: Sun },
  { value: "WEEKLY", icon: CalendarDays },
  { value: "MONTHLY", icon: Banknote },
  { value: "IRREGULAR", icon: TrendingUp },
];
const GROUPS = [
  { group: "WALLET", title: copy.groupWallets },
  { group: "BANK", title: copy.groupBanks },
  { group: "OFF", title: copy.groupOff },
] as const;
const STEPS = 3;

/**
 * First-run setup, four short screens (DESIGN.md: never more than four): name and language, how money comes in,
 * where it lives, then logging a first spend. Each screen has its own address (?step=2) so the phone's Back button
 * works. Name and language save as soon as they are chosen; "how money comes in" is saved LAST, with the accounts, because
 * it is what marks setup as finished (leave halfway and you are asked again, not skipped).
 */
export function OnboardingFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const step = Math.min(4, Math.max(1, Number(params.get("step")) || 1));
  const { lang } = useApp();
  const me = useMe();
  const update = useUpdateMe();
  const accounts = useAccounts();
  const { create } = useAccountActions();

  const [name, setName] = useState("");
  const [language, setLanguage] = useState<Language>("EN");
  const [income, setIncome] = useState<Income | null>(null);
  const [picked, setPicked] = useState<Channel[]>([]);
  const [adding, setAdding] = useState<Channel["group"] | null>(null); // which section is open for typing a name
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const seeded = useRef(false);
  const finished = useRef(false);

  // Start from what we already know (a returning v1 person has a name), once.
  useEffect(() => {
    if (!me.data || seeded.current) return;
    seeded.current = true;
    setName(me.data.name ?? "");
    setLanguage(me.data.language);
    if (me.data.incomePattern) setIncome(me.data.incomePattern);
  }, [me.data]);

  // Already set up: there is nothing to do here (the last screen is allowed, it is where they land after finishing).
  useEffect(() => {
    if (me.data && !needsOnboarding(me.data) && step < 4 && !finished.current) router.replace("/app");
  }, [me.data, step, router]);

  const go = (n: number) => {
    setProblem(null);
    router.push(`/app/onboarding?step=${n}`);
  };
  const fail = (error: unknown) => {
    const message = friendlyError(error, lang);
    setProblem(`${message.title}. ${message.body}`);
  };

  async function saveNameAndLanguage(e: FormEvent) {
    e.preventDefault();
    const first = name.trim();
    if (!first) return setProblem(copy.nameNeeded);
    setBusy(true);
    setProblem(null);
    try {
      await update.mutateAsync({ name: first, language });
      go(2);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (!income) return go(2);
    setBusy(true);
    setProblem(null);
    finished.current = true; // saving "how money comes in" ends setup: do not bounce to Home before the last screen
    try {
      const existing = (await accounts.refetch()).data ?? [];
      for (const channel of channelsToCreate(picked, existing)) await create.mutateAsync({ name: channel.name, type: channel.type });
      await update.mutateAsync({ incomePattern: income });
      go(4);
    } catch (error) {
      finished.current = false;
      fail(error); // what they chose is still on screen; they can try again
    } finally {
      setBusy(false);
    }
  }

  function addCustom(e: FormEvent) {
    e.preventDefault();
    if (!adding) return;
    const next = customChannel(custom, adding); // filed by the section it was typed in: a bank stays a bank
    if (!next) return setProblem(copy.addNeedsName);
    setProblem(null);
    setPicked((p) => withChannel(p, next));
    setCustom("");
    setAdding(null);
  }

  const toggle = (channel: Channel) => setPicked((p) => (isPicked(p, channel.name) ? withoutChannel(p, channel.name) : withChannel(p, channel)));

  if (me.isPending) return <div aria-busy="true" className="min-h-dvh" />;

  const first = (me.data?.name ?? name).trim() || null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-4 pb-6 pt-6">
      {step < 4 ? (
        <Header step={step} total={STEPS} onBack={step > 1 ? () => router.back() : undefined} />
      ) : (
        <span className="flex w-fit items-center gap-2 rounded-full border border-white/10 bg-pp-hero py-1.5 pl-1.5 pr-4 text-label-md">
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-pp-income text-pp-on-hero">
            <Check size={18} strokeWidth={3} />
          </span>
          {copy.welcome(first)}
        </span>
      )}

      {step === 1 && (
        <form onSubmit={(e) => void saveNameAndLanguage(e)} className="flex flex-1 flex-col gap-6 pt-6">
          <h1 className="font-display text-display-lg">{copy.nameTitle}</h1>
          <div className="space-y-2">
            <Label htmlFor="first-name" className="text-label-md text-white/80">
              {copy.nameLabel}
            </Label>
            <Input id="first-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="given-name" autoFocus placeholder={copy.namePlaceholder} className="h-[52px] rounded-pp-md border-2 border-pp-brand-on-dark bg-pp-hero px-4 text-body-lg text-pp-on-hero placeholder:text-white/50" />
          </div>

          <fieldset className="space-y-3">
            <legend className="text-title-md">{copy.languageTitle}</legend>
            <p className="text-body-md text-white/70">{copy.languageHint}</p>
            <div className="grid grid-cols-2 gap-3">
              {LANGUAGES.map((value) => (
                <Tile key={value} selected={language === value} onClick={() => setLanguage(value)}>
                  <span className="block text-label-lg">{copy.languages[value].name}</span>
                  <span className={cn("block text-body-sm", language === value ? "text-pp-brand-on-dark" : "text-white/60")}>{copy.languages[value].sample}</span>
                </Tile>
              ))}
            </div>
          </fieldset>

          <div className="mt-auto space-y-3 pt-4">
            {problem && <Problem text={problem} />}
            <Button size="app" block type="submit" loading={busy}>
              {busy ? copy.saving : copy.continue}
            </Button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div className="flex flex-1 flex-col gap-6 pt-6">
          <div className="space-y-3">
            <h1 className="font-display text-display-lg">{copy.incomeTitle(first)}</h1>
            <p className="text-body-lg text-white/80">{copy.incomeHint}</p>
          </div>
          <div role="group" aria-label={copy.incomeTitle(first)} className="grid gap-3">
            {INCOME.map(({ value, icon: Icon }) => (
              <Tile key={value} selected={income === value} onClick={() => setIncome(value)} className="flex items-center gap-4 pr-12">
                <span aria-hidden className={cn("grid size-12 shrink-0 place-items-center rounded-pp-md", income === value ? "bg-pp-brand text-pp-on-brand" : "bg-pp-stage text-pp-brand-on-dark")}>
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block text-label-lg">{copy.income[value].label}</span>
                  <span className={cn("block text-body-sm", income === value ? "text-pp-brand-on-dark" : "text-white/60")}>{copy.income[value].hint}</span>
                </span>
              </Tile>
            ))}
          </div>
          <div className="mt-auto pt-4">
            <Button size="app" block disabled={!income} onClick={() => go(3)}>
              {copy.continue}
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-1 flex-col gap-6 pt-6">
          <div className="space-y-3">
            <h1 className="font-display text-display-lg">{copy.channelsTitle}</h1>
            <p className="text-body-lg text-white/80">{copy.channelsHint}</p>
          </div>

          {GROUPS.map(({ group, title }) => (
            <section key={group} aria-label={title} className="space-y-3">
              <h2 className="text-overline uppercase text-white/60">{title}</h2>
              <div className="flex flex-wrap gap-2">
                {CHANNELS.filter((c) => c.group === group).map((channel) => (
                  <Pill key={channel.name} selected={isPicked(picked, channel.name)} onClick={() => toggle(channel)}>
                    {channel.label}
                  </Pill>
                ))}
                {picked
                  .filter((c) => isCustom(c) && c.group === group)
                  .map((channel) => (
                    <Pill key={channel.name} selected onClick={() => toggle(channel)}>
                      {channel.label}
                    </Pill>
                  ))}
                {adding !== group && (
                  <button
                    type="button"
                    onClick={() => {
                      setProblem(null);
                      setCustom("");
                      setAdding(group);
                    }}
                    aria-label={`${copy.addAnother}: ${title}`}
                    className={cn("flex h-12 items-center gap-2 rounded-full border border-dashed border-white/30 px-5 text-label-lg text-white/80", FOCUS)}>
                    <Plus aria-hidden size={18} strokeWidth={2} />
                    {copy.addAnother}
                  </button>
                )}
              </div>
              {adding === group && (
                <form onSubmit={addCustom} className="flex gap-2">
                  <Input autoFocus value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={40} placeholder={copy.addPlaceholder[group]} aria-label={`${copy.addAnother}: ${title}`} className="h-12 min-w-0 flex-1 rounded-pp-md bg-pp-hero px-4 text-body-md text-pp-on-hero placeholder:text-white/50" />
                  <Button type="submit" size="app" variant="secondary">
                    {copy.addButton}
                  </Button>
                </form>
              )}
            </section>
          ))}

          <div className="mt-auto space-y-3 pt-4">
            <p role="status" className="text-center text-body-md text-white/80">
              {copy.picked(picked.map((c) => c.name))}
            </p>
            {problem && <Problem text={problem} />}
            <Button size="app" block loading={busy} onClick={() => void finish()}>
              {busy ? copy.finishing : copy.finish}
            </Button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-1 flex-col gap-6 pt-6">
          <div className="space-y-3">
            <h1 className="font-display text-display-lg">{copy.firstTitle}</h1>
            <p className="text-body-lg text-white/80">{copy.firstHint}</p>
          </div>
          {/* The sheet rises from the bottom edge: it breaks out of the page padding and sits flush with the screen. */}
          {/* Only assume an account when there is just one to assume. With several, a guess would record the wrong one. */}
          <FirstSpend preferredAccount={picked.length === 1 ? picked[0].name : null} className="-mx-4 -mb-6 mt-auto" />
        </div>
      )}
    </div>
  );
}
