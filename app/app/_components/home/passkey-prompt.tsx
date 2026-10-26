"use client";

import { CircleCheckBig, Fingerprint } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/app/app/_lib/use-t";
import { passkeyArea } from "@/lib/i18n/areas/passkey";
import { rememberPasskey } from "@/lib/passkey-known";
import { finishPrompt, promptHidden, snoozePrompt } from "../../_lib/passkey-prompt";

type State = "checking" | "offer" | "busy" | "done" | "hidden";

/**
 * "Sign in faster next time": offers to save a fingerprint or face sign-in on this phone. Shown only when it can
 * work (the phone has a screen lock to unlock with, we can reach the server, and nothing is saved yet) and never
 * pushed: "Not now" hides it for two weeks. Google and the email link keep working either way. Loaded on its own, so
 * the sign-in library is not part of Home's first load.
 */
export function PasskeyPrompt() {
  const copy = useCopy(passkeyArea);
  const [state, setState] = useState<State>("checking");
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const hide = () => live && setState("hidden");
    (async () => {
      try {
        if (promptHidden(localStorage)) return hide();
        if (typeof PublicKeyCredential === "undefined" || !navigator.onLine) return hide();
        if (!(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())) return hide();
        const { authClient } = await import("@/lib/auth-client");
        const { data } = await authClient.$fetch<unknown[]>("/passkey/list-user-passkeys", { method: "GET" });
        if (Array.isArray(data) && data.length > 0) {
          finishPrompt(localStorage); // already set up (maybe on another visit): never ask again
          return hide();
        }
        if (live) setState(Array.isArray(data) ? "offer" : "hidden"); // not signed in, or no answer: say nothing
      } catch {
        hide(); // no signal, blocked storage, an old browser: this card is a nicety, never an error
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  async function setUp() {
    setProblem(null);
    setState("busy");
    try {
      const { authClient } = await import("@/lib/auth-client");
      const { error } = await authClient.passkey.addPasskey({ name: copy.deviceName, authenticatorAttachment: "platform" });
      if (error) {
        setProblem(error.status === 400 ? copy.stopped : copy.couldNotSave); // 400: they closed the prompt
        return setState("offer");
      }
      finishPrompt(localStorage);
      rememberPasskey(localStorage); // the sign-in page can now offer the fingerprint button on this phone
      setState("done");
    } catch {
      setProblem(copy.couldNotSave);
      setState("offer");
    }
  }

  if (state === "checking" || state === "hidden") return null;

  if (state === "done") {
    return (
      <section role="status" className="flex items-start gap-3 rounded-pp-lg bg-pp-income-container p-4 text-pp-ink">
        <CircleCheckBig aria-hidden size={24} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pp-income" />
        <div>
          <h2 className="text-title-md">{copy.doneTitle}</h2>
          <p className="text-body-md">{copy.doneBody}</p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="passkey-title" className="space-y-3 rounded-pp-lg bg-pp-brand-container p-4 text-pp-on-brand-container">
      <div className="flex items-start gap-3">
        <Fingerprint aria-hidden size={28} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        <div className="space-y-1">
          <h2 id="passkey-title" className="text-title-md">
            {copy.title}
          </h2>
          <p className="text-body-md">{copy.body}</p>
        </div>
      </div>
      {problem && (
        <p role="status" className="rounded-pp-md bg-pp-surface p-3 text-body-sm text-pp-ink">
          {problem}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button size="app" loading={state === "busy"} onClick={() => void setUp()}>
          {state === "busy" ? copy.settingUp : copy.setUp}
        </Button>
        <Button
          size="app"
          variant="ghost"
          disabled={state === "busy"}
          onClick={() => {
            snoozePrompt(localStorage);
            setState("hidden");
          }}
        >
          {copy.notNow}
        </Button>
      </div>
    </section>
  );
}
