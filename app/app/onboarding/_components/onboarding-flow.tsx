"use client";

import { Banknote, CalendarDays, Check, ChevronLeft, Plus, ShieldCheck, Sun, TrendingUp, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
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
import { useBusiness } from "@/lib/queries/business";
import { useMe, useUpdateMe, type MeChanges } from "@/lib/queries/me";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { resumeAt, setupScreens, type SetupScreen, type UseFor } from "../../_lib/onboarding-path";
import { CHANNELS, channelsToCreate, customChannel, isCustom, isPicked, needsOnboarding, withChannel, withoutChannel, type Channel } from "../../_lib/onboarding";
import { FirstSpend } from "./first-spend";
import { HomePreview, type LandingEntry } from "./home-preview";
import { ActionBar, FOCUS, Header, Pill, Problem, Tile } from "./parts";
import { SetupPanel } from "./setup-panel";

// Only fetched on the business paths, so a personal setup (most people's first screen) does not carry them.
const BusinessSetup = dynamic(() => import("./business-setup").then((m) => m.BusinessSetup));
const FirstSale = dynamic(() => import("./first-sale").then((m) => m.FirstSale));
const SettingUp = dynamic(() => import("./setting-up").then((m) => m.SettingUp));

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
const USES = ["PERSONAL", "BUSINESS", "BOTH"] as const satisfies readonly UseFor[];
/** The places offered first on the one-screen money step (Both); the rest open with "Show more places". */
const QUICK_CHANNELS = CHANNELS.filter((c) => c.group === "WALLET" || c.name === "Cash");

/** How wide the form is on a wide screen: the question screens share one width so everything lines up as you move through. (A phone is always one 440px column.) */
const WIDTH: Record<SetupScreen, string> = { name: "lg:max-w-[800px]", income: "lg:max-w-[800px]", channels: "lg:max-w-[800px]", business: "lg:max-w-[800px]", money: "lg:max-w-[800px]", first: "lg:max-w-[960px]", sale: "lg:max-w-[560px]" };
const DECOR = { name: "name", income: "income", channels: "channels", first: "first", business: "income", money: "channels", sale: "income" } as const;

/** The "Step 2 of 3" label above each title: wide screens only (a phone has the progress bar). */
function Eyebrow({ step, total }: { step: number; total: number }) {
  const firstRunCopy = useCopy(firstRunArea);
  return <p className="hidden text-label-md text-pp-brand-on-dark lg:mb-2 lg:block">{firstRunCopy.stepEyebrow(step, total)}</p>;
}

/**
 * First-run setup, never more than four screens (DESIGN.md). Screen 1 asks name, language and, where Business mode is on, what
 * they will use PennyPlan for; that answer picks the screens (_lib/onboarding-path.ts): personal (how money comes in, where it
 * lives, first spend), business (your business, first sale) or both (your business, your own money, first sale). Each screen has
 * its own address (?step=2) so the phone's Back button works. Name, language and the answer save as soon as they are chosen.
 * Setup is marked finished LAST: with "how money comes in" and the accounts, or, for business only, once the business exists.
 * Leave halfway and you come back to where you were.
 *
 * Phone: one column (the last step is a sheet rising from the bottom). Wide screen: a left panel with the step list and a
 * live preview, the form on the right, and a Home picture beside the last step.
 */
export function OnboardingFlow() {
  const copy = useCopy(onboardingArea);
  const firstRunCopy = useCopy(firstRunArea);
  const router = useRouter();
  const params = useSearchParams();
  const { lang } = useApp();
  const me = useMe();
  const update = useUpdateMe();
  const accounts = useAccounts();
  const { create } = useAccountActions();
  const business = useBusiness();

  const [name, setName] = useState("");
  const [language, setLanguage] = useState<Language>("EN");
  const [income, setIncome] = useState<Income | null>(null);
  const [picked, setPicked] = useState<Channel[]>([]);
  const [adding, setAdding] = useState<Channel["group"] | null>(null); // which section is open for typing a name
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [landing, setLanding] = useState<LandingEntry | null>(null); // the spend being typed on the last step
  const [answer, setAnswer] = useState<UseFor | null>(null); // "what will you use PennyPlan for?", once tapped
  const [typedBusiness, setTypedBusiness] = useState(""); // for the preview on a wide screen
  const [allPlaces, setAllPlaces] = useState(false);
  const seeded = useRef(false);
  const finished = useRef(false);
  const resumed = useRef(false);

  const useFor = answer ?? me.data?.useFor ?? null;
  // Business mode can be switched off on the server: then nobody is asked, and everyone gets the personal screens.
  const bizAvailable = business.data ? business.data.available : !!useFor && useFor !== "PERSONAL";
  const screens = setupScreens(bizAvailable ? useFor : "PERSONAL");
  const step = Math.min(screens.length, Math.max(1, Number(params.get("step")) || 1));
  const screen = screens[step - 1]!;
  const last = screen === "first" || screen === "sale";
  // The business paths count the first sale as a step ("1 of 4", B3-Start); the personal path keeps its "of 3".
  const onBusinessPath = screens.includes("business");
  const total = onBusinessPath ? screens.length : screens.length - 1;
  // Arriving at the first sale straight from the last question: show the business being set up first (B3-SettingUp).
  const [settingUp, setSettingUp] = useState(false);
  const readyParam = params.get("ready") === "1";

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
    if (me.data && !needsOnboarding(me.data) && !last && !finished.current) router.replace("/app");
  }, [me.data, last, router]);

  // Coming back to unfinished setup on a business path: open where they left off, not at the start.
  const stepParam = params.get("step");
  const businessExists = !!business.data?.business;
  const waitingToResume = !stepParam && !!me.data && needsOnboarding(me.data) && !!me.data.useFor && me.data.useFor !== "PERSONAL" && business.isLoading;
  useEffect(() => {
    if (resumed.current || !me.data || business.isLoading) return;
    resumed.current = true;
    if (stepParam || !needsOnboarding(me.data) || !onBusinessPath) return;
    const at = resumeAt({ useFor: me.data.useFor, hasBusiness: businessExists });
    if (at.stamp) {
      finished.current = true;
      // If this does not reach the server they are simply brought back here next time.
      void update.mutateAsync({ onboarded: true }).catch(() => undefined);
    }
    if (at.step > 1) router.replace(`/app/onboarding?step=${at.step}`);
  }, [me.data, business.isLoading, businessExists, onBusinessPath, stepParam, update, router]);

  // The screens after "your business" need one. Nothing is ever logged to a business that is not there.
  const missingBusiness = (screen === "money" || screen === "sale") && !!business.data && !business.data.business;
  useEffect(() => {
    if (missingBusiness) router.replace("/app/onboarding?step=2");
  }, [missingBusiness, router]);

  const go = (n: number, ready = false) => {
    setProblem(null);
    if (ready) setSettingUp(true);
    router.push(`/app/onboarding?step=${n}${ready ? "&ready=1" : ""}`);
  };
  const fail = (error: unknown) => {
    const message = friendlyError(error, lang);
    setProblem(`${message.title}. ${message.body}`);
  };

  async function saveNameAndLanguage(e: FormEvent) {
    e.preventDefault();
    const first = name.trim();
    if (!first) return setProblem(copy.nameNeeded);
    if (bizAvailable && !useFor) return setProblem(copy.useNeeded);
    setBusy(true);
    setProblem(null);
    try {
      await update.mutateAsync({ name: first, language, ...(bizAvailable && useFor && { useFor }) });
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
      go(screens.length, onBusinessPath);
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

  /** Business only (B3-Channels): where sales and costs go. Optional, like the personal places; then the business is set up. */
  async function finishBusinessChannels() {
    setBusy(true);
    setProblem(null);
    try {
      const existing = (await accounts.refetch()).data ?? [];
      for (const channel of channelsToCreate(picked, existing)) await create.mutateAsync({ name: channel.name, type: channel.type });
      go(screens.length, true);
    } catch (error) {
      fail(error); // what they picked is still on screen
    } finally {
      setBusy(false);
    }
  }

  /** For business only, the business existing is what finishes setup. */
  async function markOnboarded() {
    finished.current = true;
    try {
      await update.mutateAsync({ onboarded: true });
    } catch (error) {
      finished.current = false;
      throw error;
    }
  }

  if (me.isPending || waitingToResume) return <div aria-busy="true" className="min-h-dvh" />;

  const first = (me.data?.name ?? name).trim() || null;

  /** Back, beside the main button on a wide screen. (A phone has the arrow at the top.) */
  const back = (
    <Button type="button" variant="outline" size="app" onClick={() => router.back()} className="hidden border-white/15 bg-transparent px-5 text-pp-on-hero hover:bg-white/10 lg:inline-flex">
      <ChevronLeft aria-hidden size={18} strokeWidth={2} />
      {copy.back}
    </Button>
  );

  const welcomeChip = (
    <span className="flex w-fit items-center gap-2 rounded-full border border-white/10 bg-pp-hero py-1.5 pl-1.5 pr-4 text-label-md">
      <span aria-hidden className="grid size-8 place-items-center rounded-full bg-pp-income text-pp-stage">
        <Check size={18} strokeWidth={3} />
      </span>
      {copy.welcome(first)}
    </span>
  );

  const incomeTiles = (
    <div role="group" aria-label={screen === "money" ? copy.moneyTitle : copy.incomeTitle(first)} className={cn("grid gap-3 lg:grid-cols-2 lg:gap-4", screen === "money" && "grid-cols-2")}>
      {screen === "money" && INCOME.map(({ value }) => (
        <Tile key={value} selected={income === value} onClick={() => setIncome(value)} compact className="flex items-center justify-center text-center lg:justify-start lg:text-left">
          <span className="text-label-lg">{copy.income[value].label}</span>
        </Tile>
      ))}
      {screen !== "money" && INCOME.map(({ value, icon: Icon }) => (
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
  );

  return (
    <FirstRunShell bare={last} decor={DECOR[screen]} left={<SetupPanel screens={screens} step={step} name={name} language={language} income={income} picked={picked} businessName={business.data?.business?.name ?? typedBusiness} />}>
      <div className={cn("mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-4 pb-6 pt-6 lg:min-h-0 lg:px-0 lg:pb-0 lg:pt-0", WIDTH[screen])}>
        {!last ? (
          <div className="lg:hidden">
            <Header step={step} total={total} onBack={step > 1 ? () => router.back() : undefined} />
          </div>
        ) : null}

        {screen === "name" && (
          <form onSubmit={(e) => void saveNameAndLanguage(e)} className={cn("flex flex-1 flex-col pt-6 lg:gap-6 lg:pt-0", bizAvailable ? "gap-4" : "gap-6")}>
            <div>
              <Eyebrow step={step} total={total} />
              <h1 className={bizAvailable ? "font-display text-headline-lg lg:text-display-lg" : "font-display text-display-lg"}>{copy.nameTitle}</h1>
            </div>
            <div className="space-y-2">
              <Label htmlFor="first-name" className="text-label-md text-white/80">
                {copy.nameLabel}
              </Label>
              <Input id="first-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="given-name" autoFocus placeholder={copy.namePlaceholder} className="h-[52px] rounded-pp-md border-2 border-pp-brand-on-dark bg-pp-hero px-4 text-body-lg text-pp-on-hero placeholder:text-white/50 lg:max-w-[420px]" />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-title-md">{copy.languageTitle}</legend>
              <p className={cn("text-body-md text-white/70", bizAvailable && "hidden lg:block")}>{copy.languageHint}</p>
              <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-3", bizAvailable && "grid-cols-3 gap-2")}>
                {LANGUAGES.map((value) => (
                  // with the question below, the tiles are smaller so Continue stays on a small phone's screen
                  <Tile key={value} selected={language === value} onClick={() => setLanguage(value)} compact={bizAvailable}>
                    <span className="block text-label-lg">{copy.languages[value].name}</span>
                    <span className={cn("block text-body-sm", bizAvailable && "hidden lg:block", language === value ? "text-pp-brand-on-dark" : "text-white/60")}>{copy.languages[value].sample}</span>
                  </Tile>
                ))}
              </div>
            </fieldset>

            {bizAvailable && (
              <fieldset className="space-y-3">
                <legend className="text-title-md">{copy.useTitle}</legend>
                <div className="grid grid-cols-3 gap-2 lg:gap-3">
                  {USES.map((value) => (
                    <Tile key={value} selected={useFor === value} onClick={() => setAnswer(value)} compact className="flex flex-col items-center justify-center text-center lg:items-start lg:text-left">
                      <span className="block text-label-md lg:text-label-lg">{copy.uses[value].label}</span>
                      <span className={cn("hidden text-body-sm lg:block", useFor === value ? "text-pp-brand-on-dark" : "text-white/60")}>{copy.uses[value].hint}</span>
                    </Tile>
                  ))}
                </div>
                <p className="text-body-sm text-white/60">{copy.useHint}</p>
              </fieldset>
            )}

            <ActionBar>
              {problem && <Problem text={problem} />}
              <div className="lg:flex lg:justify-end">
                <Button size="app" block type="submit" loading={busy || business.isLoading} className="lg:w-auto lg:px-10">
                  {busy ? copy.saving : copy.continue}
                </Button>
              </div>
            </ActionBar>
          </form>
        )}

        {screen === "business" && (
          <BusinessSetup
            eyebrow={<Eyebrow step={step} total={total} />}
            back={back}
            stamp={useFor === "BUSINESS" ? markOnboarded : null}
            onName={setTypedBusiness}
            onDone={() => go(3)}
          />
        )}

        {screen === "income" && (
          <div className="flex flex-1 flex-col gap-6 pt-6 lg:pt-0">
            <div className="space-y-3">
              <div>
                <Eyebrow step={step} total={total} />
                <h1 className="font-display text-display-lg">{copy.incomeTitle(first)}</h1>
              </div>
              <p className="text-body-lg text-white/80">{copy.incomeHint}</p>
            </div>
            {incomeTiles}
            <div className="mt-auto pt-4 lg:mt-2 lg:flex lg:items-center lg:justify-between lg:pt-0">
              {back}
              <Button size="app" block disabled={!income} onClick={() => go(3)} className="lg:w-auto lg:px-10">
                {copy.continue}
              </Button>
            </div>
          </div>
        )}

        {screen === "money" && (
          <div className="flex flex-1 flex-col gap-4 pt-6 lg:gap-6 lg:pt-0">
            <div className="space-y-2 lg:space-y-3">
              <div>
                <Eyebrow step={step} total={total} />
                <h1 className="font-display text-headline-lg lg:text-display-lg">{copy.moneyTitle}</h1>
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-title-md">{copy.moneyIncome}</h2>
              <p className="text-body-md text-white/70">{copy.moneyHint}</p>
            </div>
            {incomeTiles}
            <fieldset className="space-y-3">
              <legend className="text-title-md">{copy.moneyWhere}</legend>
              <p className="text-body-md text-white/70">{copy.moneyWhereHint}</p>
              <div className="flex flex-wrap gap-2">
                {(allPlaces ? CHANNELS : QUICK_CHANNELS).map((channel) => (
                  <Pill key={channel.name} selected={isPicked(picked, channel.name)} onClick={() => toggle(channel)}>
                    {channel.label}
                  </Pill>
                ))}
                {!allPlaces && (
                  <button type="button" onClick={() => setAllPlaces(true)} className={cn("flex h-12 items-center gap-2 rounded-full border border-dashed border-white/30 px-5 text-label-lg text-white/80", FOCUS)}>
                    <Plus aria-hidden size={18} strokeWidth={2} />
                    {copy.moneyMore}
                  </button>
                )}
              </div>
            </fieldset>
            <ActionBar>
              {problem && <Problem text={problem} />}
              <div className="lg:flex lg:items-center lg:justify-between">
                {back}
                <Button size="app" block disabled={!income} loading={busy} onClick={() => void finish()} className="lg:w-auto lg:px-10">
                  {busy ? copy.saving : copy.continue}
                </Button>
              </div>
            </ActionBar>
          </div>
        )}

        {screen === "channels" && (
          <div className="flex flex-1 flex-col gap-6 pt-6 lg:pt-0">
            <div className="space-y-3">
              <div>
                <Eyebrow step={step} total={total} />
                <h1 className={onBusinessPath ? "font-display text-headline-lg lg:text-display-lg" : "font-display text-display-lg"}>{onBusinessPath ? copy.bizChannelsTitle : copy.channelsTitle}</h1>
              </div>
              <p className="text-body-lg text-white/80">{onBusinessPath ? copy.bizChannelsHint : copy.channelsHint}</p>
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
                <Button size="app" block loading={busy} onClick={() => void (onBusinessPath ? finishBusinessChannels() : finish())} className="lg:w-auto lg:px-10">
                  {busy ? (onBusinessPath ? copy.saving : copy.finishing) : onBusinessPath ? copy.continue : copy.finish}
                </Button>
              </div>
            </div>
          </div>
        )}

        {screen === "sale" && !missingBusiness && (settingUp || readyParam) && business.data?.business && (
          <SettingUp
            business={business.data.business.name}
            name={first}
            places={picked.map((c) => c.label)}
            onDone={() => {
              setSettingUp(false);
              router.replace(`/app/onboarding?step=${step}`);
            }}
          />
        )}
        {screen === "sale" && !missingBusiness && !(settingUp || readyParam) && (
          <div className="flex flex-1 flex-col gap-4 pt-2 lg:pt-0">
            <span className="flex w-fit items-center gap-2 rounded-full border border-white/10 bg-pp-hero py-1.5 pl-1.5 pr-4 text-label-md">
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-pp-income text-pp-stage">
                <Check size={18} strokeWidth={3} />
              </span>
              {copy.bizAlready(business.data?.business?.name ?? null)}
            </span>
            <FirstSale onNoBusiness={() => router.replace("/app/onboarding?step=2")} />
          </div>
        )}

        {screen === "first" && (
          <div className="flex flex-1 flex-col lg:grid lg:flex-none lg:grid-cols-[minmax(0,540px)_340px] lg:items-start lg:justify-center lg:gap-16">
            <div className="flex flex-1 flex-col gap-6 pt-6 lg:gap-5 lg:pt-0">
              {welcomeChip}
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
