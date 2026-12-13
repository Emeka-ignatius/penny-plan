import { Check, Sparkle } from "lucide-react";
import { Logo } from "@/components/first-run/shell";
import { homeArea } from "@/lib/i18n/areas/home";
import { useCopy } from "@/app/app/_lib/use-t";
import { firstRunArea } from "@/lib/i18n/areas/first-run";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import type { MeChanges } from "@/lib/queries/me";
import { cn } from "@/lib/utils";
import { stepState, type Channel } from "../../_lib/onboarding";
import type { SetupScreen } from "../../_lib/onboarding-path";

type Language = NonNullable<MeChanges["language"]>;
type Income = NonNullable<MeChanges["incomePattern"]>;

interface Props {
  screens: SetupScreen[];
  step: number;
  name: string;
  language: Language;
  income: Income | null;
  picked: Channel[];
  businessName: string;
}

/**
 * The left panel of the desktop setup: where you are in the steps (with your answers as you give them), and a small
 * live picture of what those answers do to the app. Nothing here can be tapped: it only reflects what is on the right.
 */
export function SetupPanel({ screens, step, name, language, income, picked, businessName }: Props) {
  const copy = useCopy(onboardingArea);
  const firstRunCopy = useCopy(firstRunArea);
  const home = useCopy(homeArea);
  const first = name.trim();
  const screen = screens[step - 1];
  const business = businessName.trim();

  const titles: Record<SetupScreen, { title: string; hint: string }> = {
    name: firstRunCopy.steps[0]!,
    income: firstRunCopy.steps[1]!,
    channels: firstRunCopy.steps[2]!,
    first: firstRunCopy.steps[3]!,
    business: firstRunCopy.stepBusiness,
    money: firstRunCopy.stepMoney,
    sale: firstRunCopy.stepSale,
  };

  const summary = (s: SetupScreen): string | null => {
    if (s === "name") return [first, copy.languages[language].name].filter(Boolean).join(" · ") || null;
    if (s === "income" || s === "money") return income ? copy.income[income].label : null;
    if (s === "channels") return firstRunCopy.channelsDone(picked.length);
    if (s === "business") return business || null;
    return null;
  };

  return (
    <>
      <Logo />
      {/* centred between the logo and the preview, and bigger: this is the one thing to read on this panel */}
      <ol className="my-auto space-y-8 py-10">
        {screens.map((id, i) => {
          const s = titles[id];
          const state = stepState(i, step);
          return (
            <li key={id} aria-current={state === "active" ? "step" : undefined} className="flex items-center gap-4">
              <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full text-label-lg font-bold", state === "done" && "bg-pp-income text-pp-stage", state === "active" && "bg-pp-brand-on-dark text-pp-hero", state === "pending" && "border border-white/20 text-white/60")}>
                {state === "done" ? <Check size={20} strokeWidth={3} /> : i + 1}
              </span>
              <span className="min-w-0">
                <span className={cn("block text-title-md", state === "pending" ? "text-white/70" : "text-white")}>{s.title}</span>
                <span className={cn("block truncate text-body-md", state === "active" ? "text-pp-brand-on-dark" : "text-white/55")}>{(state === "done" && summary(id)) || s.hint}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="rounded-pp-xl border border-white/10 bg-pp-stage p-4" aria-hidden>
        <p className="text-overline uppercase text-white/60">{screen === "channels" ? firstRunCopy.previewChannelsLabel : firstRunCopy.previewLabel}</p>

        {screen === "name" && (
          <div className="mt-3 space-y-2">
            <p className="text-body-sm text-pp-brand-on-dark">{firstRunCopy.previewGreeting}</p>
            <p className="font-display text-title-md">{home.hello(first || copy.namePlaceholder)}</p>
            <span className="inline-flex items-center gap-2 rounded-full bg-pp-hero px-3 py-1.5 text-label-sm">
              <Sparkle size={14} strokeWidth={1.75} className="text-pp-brand-on-dark" fill="currentColor" fillOpacity={0.3} />
              {home.pennyLabel}
            </span>
          </div>
        )}

        {(screen === "income" || screen === "money") && (
          <div className="mt-3 rounded-pp-lg bg-pp-hero p-4">
            <p className="text-overline uppercase text-pp-brand-on-dark">{firstRunCopy.safeLabel}</p>
            <p className="font-display text-amount-hero tabular-nums">{firstRunCopy.safeSample}</p>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/15">
              <span className="block h-full w-3/5 rounded-full bg-pp-brand-on-dark" />
            </span>
            <p className="mt-2 text-body-sm text-white/65">{income ? firstRunCopy.previewIncome[income] : firstRunCopy.previewIncomeIdle}</p>
          </div>
        )}

        {screen === "business" && (
          <div className="mt-3 rounded-pp-lg bg-pp-hero p-4">
            <p className="text-overline uppercase text-pp-brand-on-dark">{copy.uses.BUSINESS.label}</p>
            <p className="truncate font-display text-title-md">{business || copy.bizNamePlaceholder}</p>
            <p className="mt-1 text-body-sm text-white/65">{copy.uses.BUSINESS.hint}</p>
          </div>
        )}

        {screen === "channels" && (
          <div className="mt-3 space-y-3">
            {picked.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {picked.map((c) => (
                  <li key={c.name} className="rounded-pp-sm bg-pp-hero px-2.5 py-1.5 text-label-md">
                    {c.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-body-sm text-white/65">{firstRunCopy.previewChannelsEmpty}</p>
            )}
            {picked.length > 0 && <p className="text-body-sm text-white/65">{firstRunCopy.previewChannelsHint}</p>}
          </div>
        )}
      </div>
    </>
  );
}
