"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { friendlyError } from "@/lib/messages/messages";
import { notifyCopy } from "@/lib/messages/notify-copy";
import { primerCopy } from "@/lib/messages/primer-copy";
import { useMe } from "@/lib/queries/me";
import { useNotificationPrefs, useUpdatePref } from "@/lib/queries/notifications";
import { finishNotifyPrompt, isAndroid, notificationOffer, notifyPromptHidden, snoozeNotifyPrompt } from "../../_lib/notifications-prompt";
import { installOffer, installPromptHidden, planChoice, planEmail, snoozeInstallPrompt, type InstallOffer, type NotifyChoice } from "../../_lib/primer";
import { useInstall } from "../../_lib/use-install";
import { usePush } from "../../settings/_lib/use-push";
import { useApp } from "../app-provider";
import { InstallArt, NotificationArt } from "./primer-art";
import { PrimerScreen } from "./primer-screen";

type Ask = "notify" | "install";
type NotifyPhase = "ask" | "busy" | "blocked" | "done";

const SETTLE_MS = 1200;

/**
 * The full-screen asks, shown over the app: first "turn on notifications", then "put PennyPlan on your home screen". Each
 * shows only to someone it can help (a phone that can take notifications and has none; a browser that can install the
 * app and has not), only once the signed-in app has settled, and never over setup or the "someone else's phone" screen.
 * Closing one with the cross just snoozes it; the person is never stuck behind it. Decided once per visit, so nothing
 * appears or swaps under a thumb.
 */
export function AppPrimers() {
  const pathname = usePathname();
  const { lang, signedIn, needsOnboarding, diary } = useApp();
  const push = usePush();
  const install = useInstall();
  const prefs = useNotificationPrefs();
  const update = useUpdatePref();
  const me = useMe();
  const [emailed, setEmailed] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);

  const [queue, setQueue] = useState<Ask[] | null>(null);
  const [phase, setPhase] = useState<NotifyPhase>("ask");
  const [installing, setInstalling] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // The latest phone facts, read when the settle pause ends (the install offer can arrive a moment after the page loads).
  const facts = useRef({ push, install });
  facts.current = { push, install };

  const allowed = signedIn && !needsOnboarding && diary.owner === "ok" && !pathname.startsWith("/app/onboarding");

  useEffect(() => {
    if (queue !== null || !allowed || !push.ready) return;
    const timer = setTimeout(() => {
      const { push: p, install: i } = facts.current;
      const asks: Ask[] = [];
      if (notificationOffer({ ready: p.ready, support: p.support, permission: p.permission, subscribed: p.subscribed, hidden: notifyPromptHidden(localStorage) }) === "enable") asks.push("notify");
      if (installOffer({ installed: i.installed, canPrompt: i.canPrompt, isIOS: i.isIOS, hidden: installPromptHidden(localStorage) })) asks.push("install");
      setQueue(asks);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [queue, allowed, push.ready]);

  const next = useCallback(() => {
    setPhase("ask");
    setProblem(null);
    setQueue((q) => (q ? q.slice(1) : q));
  }, []);

  const current = allowed && queue ? queue[0] : undefined;

  // ---------------------------------------------------------------------------------------------------------- notifications
  async function choose(choice: NotifyChoice) {
    setProblem(null);
    setPhase("busy");
    try {
      if ((await push.enable()) === "blocked") {
        snoozeNotifyPrompt(localStorage);
        return setPhase("blocked");
      }
      const kinds = prefs.data ?? (await prefs.refetch()).data ?? [];
      for (const change of planChoice(choice, kinds)) await update.mutateAsync(change);
      finishNotifyPrompt(localStorage);
      setChosen(choice);
      setPhase("done");
    } catch (error) {
      const message = friendlyError(error, lang);
      setProblem(`${message.title}. ${message.body}`);
      setPhase("ask");
    }
  }
  const [chosen, setChosen] = useState<NotifyChoice>("all");

  async function emailToo() {
    setEmailBusy(true);
    try {
      const kinds = prefs.data ?? (await prefs.refetch()).data ?? [];
      for (const change of planEmail(true, kinds)) await update.mutateAsync(change);
      setEmailed(true);
    } catch (error) {
      const message = friendlyError(error, lang);
      setProblem(`${message.title}. ${message.body}`);
    } finally {
      setEmailBusy(false);
    }
  }

  const closeNotify = () => {
    if (phase === "busy") return;
    if (phase === "ask" || phase === "blocked") snoozeNotifyPrompt(localStorage);
    next();
  };

  // --------------------------------------------------------------------------------------------------------------- install
  const offer: InstallOffer = install.canPrompt ? "prompt" : install.isIOS ? "ios" : null;

  async function installNow() {
    setInstalling(true);
    try {
      const outcome = await install.prompt();
      if (outcome === "dismissed") snoozeInstallPrompt(localStorage);
    } finally {
      setInstalling(false);
      next();
    }
  }
  const closeInstall = () => {
    if (installing) return;
    snoozeInstallPrompt(localStorage);
    next();
  };

  if (current === "notify") {
    const n = primerCopy.notify;
    if (phase === "done") {
      return (
        <PrimerScreen art={<NotificationArt />} title={n.doneTitle} primary={{ label: n.done, onClick: next }} secondary={me.data?.email && !emailed ? { label: n.emailAlso, onClick: () => void emailToo(), busy: emailBusy } : undefined} hint={emailed ? n.emailDone : (problem ?? undefined)} onClose={next}>
          <p>{chosen === "all" ? n.doneAll : n.doneImportant}</p>
          {typeof navigator !== "undefined" && isAndroid(navigator.userAgent) && <p className="mt-3 text-body-md text-white/65">{notifyCopy.androidTip}</p>}
        </PrimerScreen>
      );
    }
    if (phase === "blocked") {
      return (
        <PrimerScreen art={<NotificationArt />} title={n.title} primary={{ label: n.gotIt, onClick: closeNotify }} onClose={closeNotify}>
          <p>{notifyCopy.blocked}</p>
        </PrimerScreen>
      );
    }
    const busy = phase === "busy";
    return (
      <PrimerScreen
        art={<NotificationArt />}
        title={n.title}
        primary={{ label: busy ? n.turningOn : n.all, onClick: () => void choose("all"), busy }}
        secondary={{ label: n.important, onClick: () => void choose("important") }}
        hint={problem ?? n.importantHint}
        onClose={closeNotify}
      >
        <p>{n.body}</p>
      </PrimerScreen>
    );
  }

  if (current === "install" && offer) {
    const i = primerCopy.install;
    if (offer === "ios") {
      return (
        <PrimerScreen art={<InstallArt />} title={i.title} primary={{ label: i.iosDone, onClick: closeInstall }} onClose={closeInstall}>
          <ol className="mx-auto max-w-[340px] list-decimal space-y-2 pl-5 text-left">
            {i.iosSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </PrimerScreen>
      );
    }
    return (
      <PrimerScreen art={<InstallArt />} title={i.title} primary={{ label: installing ? i.installing : i.install, onClick: () => void installNow(), busy: installing }} secondary={{ label: i.later, onClick: closeInstall }} onClose={closeInstall}>
        <p>{i.body}</p>
      </PrimerScreen>
    );
  }

  return null;
}
