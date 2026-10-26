"use client";

import { Banknote, CalendarDays, Check, ChevronLeft, Plus, ShieldCheck, Sun, TrendingUp, type LucideIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FirstRunShell } from "@/components/first-run/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCopy } from "@/app/app/_lib/use-t";
import { firstRunArea } from "@/lib/i18n/areas/first-run";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import { friendlyError } from "@/lib/messages/messages";
import { useAccountActions, useAccounts } from "@/lib/queries/accounts";
import { useMe, useUpdateMe, type MeChanges } from "@/lib/queries/me";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { CHANNELS, channelsToCreate, customChannel, isCustom, isPicked, needsOnboarding, withChannel, withoutChannel, type Channel } from "../../_lib/onboarding";
import { FirstSpend } from "./first-spend";
import { HomePreview, type LandingEntry } from "./home-preview";
import { FOCUS, Header, Pill, Problem, Tile } from "./parts";
import { SetupPanel } from "./setup-panel";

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
  { group: "WALLET", title: "groupWallets" },
  { group: "BANK", title: "groupBanks" },
  { group: "OFF", title: "groupOff" },
] as const;
const STEPS = 3;

/** How wide the form is on a wide screen, by step: steps 1 to 3 share one width so everything lines up as you move through. (A phone is always one 440px column.) */
const WIDTH: Record<number, string> = { 1: "lg:max-w-[800px]", 2: "lg:max-w-[800px]", 3: "lg:max-w-[800px]", 4: "lg:max-w-[960px]" };
const DECOR = ["name", "income", "channels", "first"] as const;

/** The "Step 2 of 3" label above each title: wide screens only (a phone has the progress bar). */
function Eyebrow({ step }: { step: number }) {
  const firstRunCopy = useCopy(firstRunArea);
  return <p className="hidden text-label-md text-pp-brand-on-dark lg:mb-2 lg:block">{firstRunCopy.stepEyebrow(step, STEPS)}</p>;
}

/**
 * First-run setup, four short screens (DESIGN.md: never more than four): name and language, how money comes in,
 * where it lives, then logging a first spend. Each screen has its own address (?step=2) so the phone's Back button
 * works. Name and language save as soon as they are chosen; "how money comes in" is saved LAST, with the accounts, because
 * it is what marks setup as finished (leave halfway and you are asked again, not skipped).
 *
 * Phone: one column (the last step is a sheet rising from the bottom). Wide screen: a left panel with the step list and a
 * live preview, the form on the right, and a Home picture beside the last step.
 */
export function OnboardingFlow() {
  const copy = useCopy(onboardingArea);
  const firstRunCopy = useCopy(firstRunArea);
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
  const [landing, setLanding] = useState<LandingEntry | null>(null); // the spend being typed on the last step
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

  /** Back, beside the main button on a wide screen. (A phone has the arrow at the top.) */
  const back = (
    <Button type="button" variant="outline" size="app" onClick={() => router.back()} className="hidden border-white/15 bg-transparent px-5 text-pp-on-hero hover:bg-white/10 lg:inline-flex">
      <ChevronLeft aria-hidden size={18} strokeWidth={2} />
      {copy.back}
    </Button>
  );

  return (
    <FirstRunShell bare={step === 4} decor={DECOR[step - 1]} left={<SetupPanel step={step} name={name} language={language} income={income} picked={picked} />}>
      <div className={cn("mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-4 pb-6 pt-6 lg:min-h-0 lg:px-0 lg:pb-0 lg:pt-0", WIDTH[step])}>
        {step < 4 ? (
          <div className="lg:hidden">
            <Header step={step} total={STEPS} onBack={step > 1 ? () => router.back() : undefined} />
          </div>
        ) : null}

        {step === 1 && (
          <form onSubmit={(e) => void saveNameAndLanguage(e)} className="flex flex-1 flex-col gap-6 pt-6 lg:pt-0">
            <div>
              <Eyebrow step={step} />
              <h1 className="font-display text-display-lg">{copy.nameTitle}</h1>
            </div>
            <div className="space-y-2">
              <Label htmlFor="first-name" className="text-label-md text-white/80">
                {copy.nameLabel}
              </Label>
              <Input id="first-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="given-name" autoFocus placeholder={copy.namePlaceholder} className="h-[52px] rounded-pp-md border-2 border-pp-brand-on-dark bg-pp-hero px-4 text-body-lg text-pp-on-hero placeholder:text-white/50 lg:max-w-[420px]" />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-title-md">{copy.languageTitle}</legend>
              <p className="text-body-md text-white/70">{copy.languageHint}</p>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                {LANGUAGES.map((value) => (
                  <Tile key={value} selected={language === value} onClick={() => setLanguage(value)}>
                    <span className="block text-label-lg">{copy.languages[value].name}</span>
                    <span className={cn("block text-body-sm", language === value ? "text-pp-brand-on-dark" : "text-white/60")}>{copy.languages[value].sample}</span>
                  </Tile>
                ))}
              </div>
            </fieldset>

            <div className="mt-auto space-y-3 pt-4 lg:mt-2">
              {problem && <Problem text={problem} />}
              <div className="lg:flex lg:justify-end">
                <Button size="app" block type="submit" loading={busy} className="lg:w-auto lg:px-10">
                  {busy ? copy.saving : copy.continue}
                </Button>
              </div>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="flex flex-1 flex-col gap-6 pt-6 lg:pt-0">
            <div className="space-y-3">
              <div>
                <Eyebrow step={step} />
                <h1 className="font-display text-display-lg">{copy.incomeTitle(first)}</h1>
              </div>
              <p className="text-body-lg text-white/80">{copy.incomeHint}</p>
            </div>
            <div role="group" aria-label={copy.incomeTitle(first)} className="grid gap-3 lg:grid-cols-2 lg:gap-4">
              {INCOME.map(({ value, icon: Icon }) => (
                <Tile key={value} selected={income === value} onClick={() => setIncome(value)} className="flex items-center gap-4 pr-12 lg:flex-col lg:items-start lg:gap-4 lg:p-6 lg:pr-6">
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
            <div className="mt-auto pt-4 lg:mt-2 lg:flex lg:items-center lg:justify-between lg:pt-0">
              {back}
              <Button size="app" block disabled={!income} onClick={() => go(3)} className="lg:w-auto lg:px-10">
                {copy.continue}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-1 flex-col gap-6 pt-6 lg:pt-0">
            <div className="space-y-3">
              <div>
                <Eyebrow step={step} />
                <h1 className="font-display text-display-lg">{copy.channelsTitle}</h1>
              </div>
              <p className="text-body-lg text-white/80">{copy.channelsHint}</p>
            </div>

            {/* three columns on a wide screen: wallets, banks, off the app */}
            <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:items-stretch lg:gap-6">
              {GROUPS.map(({ group, title: titleKey }) => {
                const title = copy[titleKey];
                return (
                <section key={group} aria-label={title} className="space-y-3 lg:space-y-5 lg:rounded-pp-xl lg:border lg:border-white/10 lg:bg-pp-hero lg:p-7">
                  <h2 className="text-overline uppercase text-white/60 lg:text-label-md">{title}</h2>
                  <div className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-3">
                    {CHANNELS.filter((c) => c.group === group).map((channel) => (
                      <Pill key={channel.name} selected={isPicked(picked, channel.name)} onClick={() => toggle(channel)} className="lg:h-14 lg:px-6 lg:text-title-md">
                        {channel.label}
                      </Pill>
                    ))}
                    {picked
                      .filter((c) => isCustom(c) && c.group === group)
                      .map((channel) => (
                        <Pill key={channel.name} selected onClick={() => toggle(channel)} className="lg:h-14 lg:px-6 lg:text-title-md">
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
                        className={cn("flex h-12 items-center gap-2 rounded-full border border-dashed border-white/30 px-5 text-label-lg text-white/80 lg:h-14 lg:px-6", FOCUS)}>
                        <Plus aria-hidden size={18} strokeWidth={2} />
                        {copy.addAnother}
                      </button>
                    )}
                  </div>
                  {adding === group && (
                    <form onSubmit={addCustom} className="flex gap-2 lg:flex-col">
                      <Input autoFocus value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={40} placeholder={copy.addPlaceholder[group]} aria-label={`${copy.addAnother}: ${title}`} className="h-12 min-w-0 flex-1 rounded-pp-md bg-pp-stage px-4 text-body-md text-pp-on-hero placeholder:text-white/50 lg:flex-none" />
                      <Button type="submit" size="app" variant="secondary">
                        {copy.addButton}
                      </Button>
                    </form>
                  )}
                </section>
                );
              })}
            </div>

            <div className="mt-auto space-y-3 pt-4 lg:mt-2 lg:space-y-4 lg:pt-0">
              <p role="status" className="text-center text-body-md text-white/80 lg:hidden">
                {copy.picked(picked.map((c) => c.name))}
              </p>
              {problem && <Problem text={problem} />}
              <div className="lg:flex lg:items-center lg:gap-4">
                {back}
                <span role="status" className="hidden text-label-lg lg:ml-auto lg:block">
                  {firstRunCopy.pickedCount(picked.length)}
                </span>
                <Button size="app" block loading={busy} onClick={() => void finish()} className="lg:w-auto lg:px-10">
                  {busy ? copy.finishing : copy.finish}
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-1 flex-col lg:grid lg:flex-none lg:grid-cols-[minmax(0,540px)_340px] lg:items-start lg:justify-center lg:gap-16">
            <div className="flex flex-1 flex-col gap-6 pt-6 lg:gap-5 lg:pt-0">
              <span className="flex w-fit items-center gap-2 rounded-full border border-white/10 bg-pp-hero py-1.5 pl-1.5 pr-4 text-label-md">
                <span aria-hidden className="grid size-8 place-items-center rounded-full bg-pp-income text-pp-stage">
                  <Check size={18} strokeWidth={3} />
                </span>
                {copy.welcome(first)}
              </span>
              <div className="space-y-3">
                <h1 className="font-display text-display-lg">
                  {copy.firstTitleLead}
                  <span className="lg:text-pp-brand-on-dark">{copy.firstTitleAccent}</span>
                </h1>
                <p className="text-body-lg text-white/80">{copy.firstHint}</p>
              </div>
              {/* The sheet rises from the bottom edge on a phone: it breaks out of the page padding and sits flush with the screen. */}
              {/* Only assume an account when there is just one to assume. With several, a guess would record the wrong one. */}
              <FirstSpend preferredAccount={picked.length === 1 ? picked[0].name : null} onPreview={setLanding} className="-mx-4 -mb-6 mt-auto lg:mx-0 lg:mb-0 lg:mt-0" />
              <div className="hidden items-center justify-between gap-4 text-body-sm text-white/60 lg:flex">
                <button type="button" onClick={() => router.replace("/app")} className={cn("shrink-0 whitespace-nowrap rounded-pp-sm text-label-lg text-white", FOCUS)}>
                  {copy.later}
                </button>
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <ShieldCheck aria-hidden size={16} strokeWidth={1.75} className="shrink-0" />
                  {copy.trustShort}
                </span>
              </div>
            </div>
            <HomePreview name={first} entry={landing} lang={language === "PCM" ? "PCM" : "EN"} className="hidden lg:block lg:pt-[4.25rem]" />
          </div>
        )}
      </div>
    </FirstRunShell>
  );
}
