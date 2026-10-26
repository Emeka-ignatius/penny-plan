import { Check, Sparkle } from "lucide-react";
import { Logo } from "@/components/first-run/shell";
import { homeCopy } from "@/lib/messages/copy";
import { useCopy } from "@/app/app/_lib/use-t";
import { firstRunArea } from "@/lib/i18n/areas/first-run";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import type { MeChanges } from "@/lib/queries/me";
import { cn } from "@/lib/utils";
import { stepState, type Channel } from "../../_lib/onboarding";

type Language = NonNullable<MeChanges["language"]>;
type Income = NonNullable<MeChanges["incomePattern"]>;

interface Props {
  step: number;
  name: string;
  language: Language;
  income: Income | null;
  picked: Channel[];
}

/**
 * The left panel of the desktop setup: where you are in the four steps (with your answers as you give them), and a small
 * live picture of what those answers do to the app. Nothing here can be tapped: it only reflects what is on the right.
 */
export function SetupPanel({ step, name, language, income, picked }: Props) {
  const copy = useCopy(onboardingArea);
  const firstRunCopy = useCopy(firstRunArea);
  const home = homeCopy(language === "PCM" ? "PCM" : "EN");
  const first = name.trim();

  const summary = (i: number): string | null => {
    if (i === 0) return [first, copy.languages[language].name].filter(Boolean).join(" · ") || null;
    if (i === 1) return income ? copy.income[income].label : null;
    if (i === 2) return firstRunCopy.channelsDone(picked.length);
    return null;
  };

  return (
    <>
      <Logo />
      {/* centred between the logo and the preview, and bigger: this is the one thing to read on this panel */}
      <ol className="my-auto space-y-8 py-10">
        {firstRunCopy.steps.map((s, i) => {
          const state = stepState(i, step);
          return (
            <li key={s.title} aria-current={state === "active" ? "step" : undefined} className="flex items-center gap-4">
              <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full text-label-lg font-bold", state === "done" && "bg-pp-income text-pp-stage", state === "active" && "bg-pp-brand-on-dark text-pp-hero", state === "pending" && "border border-white/20 text-white/60")}>
                {state === "done" ? <Check size={20} strokeWidth={3} /> : i + 1}
              </span>
              <span className="min-w-0">
                <span className={cn("block text-title-md", state === "pending" ? "text-white/70" : "text-white")}>{s.title}</span>
                <span className={cn("block truncate text-body-md", state === "active" ? "text-pp-brand-on-dark" : "text-white/55")}>{(state === "done" && summary(i)) || s.hint}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="rounded-pp-xl border border-white/10 bg-pp-stage p-4" aria-hidden>
        <p className="text-overline uppercase text-white/60">{step === 3 ? firstRunCopy.previewChannelsLabel : firstRunCopy.previewLabel}</p>

        {step === 1 && (
          <div className="mt-3 space-y-2">
            <p className="text-body-sm text-pp-brand-on-dark">{firstRunCopy.previewGreeting}</p>
            <p className="font-display text-title-md">{home.hello(first || copy.namePlaceholder)}</p>
            <span className="inline-flex items-center gap-2 rounded-full bg-pp-hero px-3 py-1.5 text-label-sm">
              <Sparkle size={14} strokeWidth={1.75} className="text-pp-brand-on-dark" fill="currentColor" fillOpacity={0.3} />
              {home.pennyLabel}
            </span>
          </div>
        )}

        {step === 2 && (
          <div className="mt-3 rounded-pp-lg bg-pp-hero p-4">
            <p className="text-overline uppercase text-pp-brand-on-dark">{firstRunCopy.safeLabel}</p>
            <p className="font-display text-amount-hero tabular-nums">{firstRunCopy.safeSample}</p>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/15">
              <span className="block h-full w-3/5 rounded-full bg-pp-brand-on-dark" />
            </span>
            <p className="mt-2 text-body-sm text-white/65">{income ? firstRunCopy.previewIncome[income] : firstRunCopy.previewIncomeIdle}</p>
          </div>
        )}

        {step === 3 && (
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
