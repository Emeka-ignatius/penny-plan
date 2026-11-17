"use client";

import { Fingerprint, MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { knowsPasskey, rememberPasskey } from "@/lib/passkey-known";
import { useCopy } from "@/app/app/_lib/use-t";
import { signInArea } from "@/lib/i18n/areas/sign-in";
import type { SignInCopy } from "@/lib/messages/sign-in-copy";
import { FloatingCards } from "@/components/first-run/floating-cards";
import { SignInPanel } from "@/components/first-run/sign-in-panel";
import { FirstRunShell, Logo } from "@/components/first-run/shell";

const RESEND_SECONDS = 30;

type Problem = keyof Pick<SignInCopy, "needEmail" | "linkNotSent" | "linkTooMany" | "googleNotOpened" | "passkeyNone" | "passkeyStopped" | "linkExpired">;

/** The sign-in page: Google, fingerprint or face, or a one-time link by email. Same page for new and returning people. */
export function SignInScreen({ next, notice, initialEmail = "" }: { next: string; notice: "link" | "google" | null; initialEmail?: string }) {
  const copy = useCopy(signInArea);
  const [email, setEmail] = useState(initialEmail);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState<"email" | "google" | "passkey" | null>(null);
  const [problem, setProblem] = useState<Problem | null>(notice === "link" ? "linkExpired" : notice === "google" ? "googleNotOpened" : null);
  const [wait, setWait] = useState(0);
  // Only offer "Use fingerprint or face" where one is saved: with none, the phone would show a confusing picker (USB keys, "another device").
  const [hasPasskey, setHasPasskey] = useState(false);
  useEffect(() => setHasPasskey(knowsPasskey(localStorage)), []);

  const done = () => window.location.assign(next);
  const errorPage = (why: string) => `/sign-in?error=${why}&next=${encodeURIComponent(next)}`;

  // Phones that already hold a passkey for PennyPlan offer it on the email box itself (no tap needed on the button).
  useEffect(() => {
    if (typeof PublicKeyCredential === "undefined" || !PublicKeyCredential.isConditionalMediationAvailable) return;
    void PublicKeyCredential.isConditionalMediationAvailable().then((available) => {
      if (available) void authClient.signIn.passkey({ autoFill: true }).then((result) => {
        if (result?.error) return;
        rememberPasskey(localStorage);
        done();
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function sendLink(address: string) {
    setProblem(null);
    if (!/^\S+@\S+\.\S+$/.test(address)) return setProblem("needEmail");
    setBusy("email");
    try {
      const { error } = await authClient.signIn.magicLink({ email: address, callbackURL: next, errorCallbackURL: errorPage("link") });
      if (error) return setProblem(error.status === 429 ? "linkTooMany" : "linkNotSent");
      setSentTo(address);
      setWait(RESEND_SECONDS);
    } catch {
      setProblem("linkNotSent"); // no signal: what they typed stays in the box
    } finally {
      setBusy(null);
    }
  }

  async function google() {
    setProblem(null);
    setBusy("google");
    try {
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: errorPage("google") });
      if (error) setProblem("googleNotOpened");
    } catch {
      setProblem("googleNotOpened");
    } finally {
      setBusy(null);
    }
  }

  async function passkey() {
    setProblem(null);
    setBusy("passkey");
    try {
      const result = await authClient.signIn.passkey();
      if (result?.error) setProblem(result.error.status === 400 || result.error.status === 404 ? "passkeyNone" : "passkeyStopped");
      else {
        rememberPasskey(localStorage);
        done();
      }
    } catch {
      setProblem("passkeyStopped");
    } finally {
      setBusy(null);
    }
  }

  return (
    <FirstRunShell decor="signIn" left={<SignInPanel />}>
    {/* a phone gets one column; from a wide screen the brand panel is on the left and this is the form beside it */}
    <main className="flex min-h-dvh flex-col px-4 pb-8 pt-8 lg:min-h-0 lg:w-full lg:max-w-[420px] lg:px-0 lg:py-0">
      <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col lg:max-w-none">
        <Logo className="lg:hidden" />

        {sentTo ? (
          <section aria-live="polite" className="mt-16 space-y-4 lg:mt-0">
            <MailCheck aria-hidden size={40} strokeWidth={1.75} className="text-pp-brand-on-dark" />
            <h1 className="font-display text-headline-lg">{copy.sentTitle}</h1>
            <p className="text-body-lg text-white/80">{copy.sentBody(sentTo)}</p>
            <p className="text-body-sm text-white/70">{copy.sentTip}</p>
            {problem && <Problem text={copy[problem]} />}
            <div className="grid gap-2 pt-2">
              <Button size="app" block variant="secondary" disabled={wait > 0} loading={busy === "email"} onClick={() => void sendLink(sentTo)}>
                {wait > 0 ? copy.sendAgainIn(wait) : copy.sendAgain}
              </Button>
              <Button size="app" block variant="ghost" className="text-pp-on-hero hover:bg-white/10" onClick={() => { setSentTo(null); setProblem(null); }}>
                {copy.useAnotherEmail}
              </Button>
            </div>
          </section>
        ) : (
          <section className="mt-4 space-y-6 lg:mt-0">
            <div className="lg:hidden">
              <FloatingCards />
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-display-lg">{copy.headline}</h1>
              <p className="text-body-lg text-white/80">{hasPasskey ? copy.lead : copy.leadNoPasskey}</p>
            </div>

            <div className="grid gap-3">
              <Button size="app" block variant="outline" loading={busy === "google"} onClick={() => void google()} className="border-white/10 bg-pp-hero text-pp-on-hero hover:bg-white/10">
                <GoogleMark />
                {copy.google}
              </Button>
              {hasPasskey && (
                <Button size="app" block variant="outline" loading={busy === "passkey"} onClick={() => void passkey()} className="border-white/10 bg-pp-hero text-pp-on-hero hover:bg-white/10">
                  <Fingerprint aria-hidden strokeWidth={1.75} />
                  {copy.passkey}
                </Button>
              )}
            </div>

            <div className="flex items-center gap-3 text-body-sm text-white/70" aria-hidden>
              <span className="h-px flex-1 bg-white/15" />
              {copy.or}
              <span className="h-px flex-1 bg-white/15" />
            </div>

            <form
              noValidate
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                void sendLink(email.trim());
              }}
              className="space-y-3"
            >
              <Label htmlFor="email" className="text-label-md">
                {copy.emailLabel}
              </Label>
              <Input id="email" name="email" type="email" inputMode="email" autoComplete="username webauthn" placeholder={copy.emailPlaceholder} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={problem === "needEmail"} className="h-[52px] rounded-pp-md border-white/10 bg-pp-hero px-4 text-body-lg text-pp-on-hero placeholder:text-white/50 focus-visible:ring-pp-brand-on-dark" />
              {problem && <Problem text={copy[problem]} />}
              <Button size="app" block type="submit" loading={busy === "email"}>
                {busy === "email" ? copy.sending : copy.sendLink}
              </Button>
            </form>
            <p className="text-center text-body-sm text-white/70">
              {copy.agreeLead}{" "}
              <a href="/terms" className="inline-flex min-h-touch items-center underline underline-offset-2">{copy.terms}</a> {copy.agreeAnd}{" "}
              <a href="/privacy" className="inline-flex min-h-touch items-center underline underline-offset-2">{copy.privacy}</a>.
            </p>
            <p className="text-center text-body-sm text-white/70">{copy.emailNote}</p>
          </section>
        )}

        <p className="mt-auto pt-10 text-center text-body-sm text-white/70 lg:hidden">{copy.trust}</p>
      </div>
    </main>
    </FirstRunShell>
  );
}

function Problem({ text }: { text: string }) {
  return (
    <p role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm text-pp-ink">
      {text}
    </p>
  );
}

/** Google's "G", drawn here so the page loads nothing from another site. */
function GoogleMark() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.66 4.1-5.5 4.1-3.3 0-6-2.74-6-6.1s2.7-6.1 6-6.1c1.88 0 3.14.8 3.86 1.5l2.64-2.54C16.8 3.5 14.64 2.5 12 2.5 6.76 2.5 2.5 6.76 2.5 12S6.76 21.5 12 21.5c5.5 0 9.14-3.86 9.14-9.3 0-.62-.06-1.1-.16-1.6H12z" />
    </svg>
  );
}
