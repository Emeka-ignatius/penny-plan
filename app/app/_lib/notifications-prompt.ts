import { promptMemory } from "@/lib/prompt-memory";
import type { PushSupport } from "../settings/_lib/push";

/** Closing the full-screen ask hides it for three days (it is the one thing that makes reminders reach the phone); turning notifications on hides it for good. Kept on this phone only. */
const memory = promptMemory("pp-notify-prompt", 3 * 86_400_000);
export const notifyPromptHidden = memory.hidden;
export const snoozeNotifyPrompt = memory.snooze;
export const finishNotifyPrompt = memory.finish;

export type NotificationOffer = "enable" | "install" | null;

/**
 * What the Home card should offer, if anything. Only to someone whose phone could take notifications but has none yet:
 * an iPhone is told how to add the app to the home screen first (it cannot do notifications otherwise); a phone that has
 * BLOCKED notifications is left alone here (asking again does nothing; Settings explains how to allow them).
 */
export function notificationOffer(f: { ready: boolean; support: PushSupport; permission: "default" | "granted" | "denied"; subscribed: boolean; hidden: boolean }): NotificationOffer {
  if (!f.ready || f.hidden || f.subscribed) return null;
  if (f.support === "install-first") return "install";
  if (f.support !== "ready") return null;
  if (f.permission === "denied") return null;
  return "enable";
}

/**
 * Which kinds still need to be sent to the phone once it is switched on: the ones that are on but do not list the phone.
 * A kind the person switched OFF is left off: turning notifications on for the phone never overrules a choice they made.
 */
export const prefsNeedingPhone = <P extends { enabled: boolean; channels: readonly string[] }>(prefs: readonly P[]): P[] => prefs.filter((p) => p.enabled && !p.channels.includes("PUSH"));

/** Android lets the person choose "pop on screen" for an app's notifications; a web page cannot choose it for them. */
export const isAndroid = (userAgent: string): boolean => /Android/i.test(userAgent);
