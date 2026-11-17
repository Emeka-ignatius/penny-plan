"use client";

import { ArrowRight, CheckSquare, Clock, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { surveyCopy } from "@/lib/messages/survey-copy";
import { cn } from "@/lib/utils";
import { founderLink, TOTAL, type Contact } from "./flow";
import { Confetti, PennyFace } from "./survey-art";

const pill = "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-body-md text-pp-on-hero";

/** The opening screen on a phone: what this is, how long it takes, and that nothing is forced. Wide screens go straight to the first question. */
export function Intro({ onStart, onLater, onClose }: { onStart: () => void; onLater: () => void; onClose: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-6 pb-8 pt-4 text-center">
      <div className="flex justify-end">
        <Button size="app" variant="ghost" aria-label={surveyCopy.close} onClick={onClose} className="size-12 rounded-pp-md bg-white/5 p-0 text-white/70 hover:bg-white/10">
          <X aria-hidden size={22} />
        </Button>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <div className="relative flex size-[200px] items-center justify-center rounded-full bg-white/5">
          <PennyFace face="smile" ear className="size-[150px]" />
          <span className="absolute -right-6 top-6 rounded-full bg-pp-brand-container px-4 py-2 text-title-sm text-pp-on-brand-container shadow-pp-2">{surveyCopy.introBubble}</span>
        </div>
        <div className="space-y-3">
          <h1 className="font-display text-headline-lg">{surveyCopy.introTitle}</h1>
          <p className="text-body-lg text-white/70">{surveyCopy.introBody}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          <span className={pill}>
            <Clock aria-hidden size={18} className="text-pp-brand-on-dark" />
            {surveyCopy.introTime}
          </span>
          <span className={pill}>
            <CheckSquare aria-hidden size={18} className="text-pp-brand-on-dark" />
            {surveyCopy.introCount(TOTAL)}
          </span>
          <span className={pill}>
            <ArrowRight aria-hidden size={18} className="text-pp-brand-on-dark" />
            {surveyCopy.introSkip}
          </span>
        </div>
      </div>
      <div className="space-y-2">
        <Button size="app" block onClick={onStart}>
          {surveyCopy.introStart}
          <ArrowRight aria-hidden size={20} />
        </Button>
        <Button size="app" variant="ghost" block onClick={onLater} className="text-white/60 hover:bg-white/5">
          {surveyCopy.introLater}
        </Button>
        <p className="pt-2 text-body-sm text-white/50">{surveyCopy.introPrivacy}</p>
      </div>
    </main>
  );
}

const field = "h-[52px] w-full rounded-pp-md border-2 border-white/10 bg-white/5 px-4 text-body-lg text-pp-on-hero placeholder:text-white/40 focus:border-pp-brand-on-dark focus:outline-none";

/**
 * The last step for someone with no account: a name and an email, both optional. `formId` lets the Finish button live in the footer
 * of the page and still submit this form. The third box is for bots: a person never sees it, so it stays empty.
 */
export function ContactStep({ formId, initial, onSubmit, problem }: { formId: string; initial: Contact; onSubmit: (c: Contact) => void; problem: boolean }) {
  const [name, setName] = useState(initial.name ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [trap, setTrap] = useState("");
  return (
    <ContactFields
      formId={formId}
      values={{ name, email, trap }}
      onChange={{ name: setName, email: setEmail, trap: setTrap }}
      onSubmit={() => onSubmit({ name: name.trim() || undefined, email: email.trim() || undefined, website: trap })}
      problem={problem}
    />
  );
}

/** The boxes themselves, with no state of their own (so they can be drawn and checked on their own). */
export function ContactFields({ formId, values, onChange, onSubmit, problem }: { formId: string; values: { name: string; email: string; trap: string }; onChange: { name: (v: string) => void; email: (v: string) => void; trap: (v: string) => void }; onSubmit: () => void; problem: boolean }) {
  const { name, email, trap } = values;
  return (
    <form
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="max-w-[520px] space-y-5"
    >
      <div className="space-y-2">
        <label htmlFor="survey-name" className="text-title-sm">
          {surveyCopy.nameLabel}
        </label>
        <input id="survey-name" name="name" autoComplete="given-name" maxLength={80} value={name} onChange={(e) => onChange.name(e.target.value)} placeholder={surveyCopy.namePlaceholder} className={field} />
      </div>
      <div className="space-y-2">
        <label htmlFor="survey-email" className="text-title-sm">
          {surveyCopy.emailLabel}
        </label>
        <input id="survey-email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => onChange.email(e.target.value)} placeholder={surveyCopy.emailPlaceholder} aria-invalid={problem} aria-describedby={problem ? "survey-email-problem" : undefined} className={cn(field, problem && "border-pp-warning")} />
        {problem && (
          <p id="survey-email-problem" role="alert" className="text-body-md text-pp-warning">
            {surveyCopy.emailLook}
          </p>
        )}
      </div>
      {/* People never see or reach this one */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="survey-website">Website</label>
        <input id="survey-website" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => onChange.trap(e.target.value)} />
      </div>
    </form>
  );
}

/**
 * The end: thanks, what happens to the answers, and an open door to the founder that is only ever opened by the person.
 * For someone with no account (`firstExpenseHref` set) the main thing on offer is logging their first expense, which is sign-up.
 */
export function Thanks({ sendFailed, onRetry, founderNumber, firstExpenseHref, homeHref = "/app" }: { sendFailed: boolean; onRetry: () => void; founderNumber: string | undefined; firstExpenseHref?: string; homeHref?: string }) {
  const link = founderLink(founderNumber);
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-[1000px] flex-col justify-center px-6 py-10 lg:flex-row lg:items-center lg:gap-14">
      <Confetti />
      <div className="relative flex flex-col items-center gap-5 text-center lg:flex-1 lg:items-start lg:text-left">
        <PennyFace face="grin" ear className="size-40 lg:size-32" />
        <h1 className="font-display text-headline-lg lg:text-display-sm">{surveyCopy.thanksTitle}</h1>
        <p className="text-body-lg text-white/70">{surveyCopy.thanksBody}</p>
        {sendFailed && (
          <div role="status" className="w-full space-y-2 rounded-pp-lg border border-white/10 bg-white/5 p-4 text-left">
            <p className="text-body-md">{surveyCopy.notSent}</p>
            <Button size="app" variant="outline" onClick={onRetry} className="border-white/15 bg-transparent text-pp-on-hero hover:bg-white/10">
              {surveyCopy.tryAgain}
            </Button>
          </div>
        )}
        {firstExpenseHref ? (
          // Someone with no account: the way on is to log a first spend, which is where an account is made.
          <section aria-labelledby="survey-first-expense" className="w-full space-y-3 rounded-pp-xl bg-pp-brand-container p-5 text-left text-pp-on-brand-container">
            <h2 id="survey-first-expense" className="text-title-lg">
              {surveyCopy.guestCtaTitle}
            </h2>
            <p className="text-body-md">{surveyCopy.guestCtaBody}</p>
            <Link href={firstExpenseHref} className={cn(buttonVariants({ size: "app", block: true }))}>
              {surveyCopy.guestCtaButton}
            </Link>
          </section>
        ) : (
          <Link href={homeHref} className={cn(buttonVariants({ size: "app" }), "hidden lg:inline-flex")}>
            {surveyCopy.home}
          </Link>
        )}
      </div>
      <div className="relative mt-8 w-full space-y-4 lg:mt-0 lg:max-w-[420px] lg:flex-1">
        <section aria-labelledby="survey-next" className="hidden space-y-3 rounded-pp-xl border border-white/10 bg-white/5 p-5 lg:block">
          <h2 id="survey-next" className="text-label-md uppercase tracking-wide text-pp-brand-on-dark">
            {surveyCopy.nextTitle}
          </h2>
          <ol className="space-y-3">
            {surveyCopy.nextSteps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-body-md">
                <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-label-md text-pp-brand-on-dark">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>
        {link && (
          <section aria-labelledby="survey-founder" className="space-y-3 rounded-pp-xl border border-white/10 bg-white/5 p-5">
            <h2 id="survey-founder" className="text-title-md">
              {surveyCopy.founderTitle}
            </h2>
            <p className="text-body-md text-white/70">{surveyCopy.founderBody}</p>
            <a href={link} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ size: "app", variant: "ghost" }), "w-full justify-center gap-2 bg-white/10 text-pp-brand-on-dark hover:bg-white/15 lg:w-auto")}>
              <MessageCircle aria-hidden size={20} />
              {surveyCopy.founderButton}
            </a>
          </section>
        )}
        <Link href={homeHref} className={cn(buttonVariants({ size: "app", block: true, variant: firstExpenseHref ? "ghost" : "default" }), firstExpenseHref ? "text-white/70 hover:bg-white/5" : "lg:hidden")}>
          {firstExpenseHref ? surveyCopy.guestHome : surveyCopy.home}
        </Link>
      </div>
    </main>
  );
}
