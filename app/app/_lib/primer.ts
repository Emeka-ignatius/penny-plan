import { promptMemory } from "@/lib/prompt-memory";
import type { Channel, NotificationType, PrefChanges } from "@/lib/queries/notifications";
import { withChannel } from "../settings/_lib/settings";

const DAY = 86_400_000;

// ----------------------------------------------------------------------------------------------- the two full-screen asks
/** "Install PennyPlan": asked again after a week if it was waved away. Installing makes it stop for good (it is then installed). */
const installMemory = promptMemory("pp-install-prompt", 7 * DAY);
export const installPromptHidden = installMemory.hidden;
export const snoozeInstallPrompt = installMemory.snooze;

export type InstallOffer = "prompt" | "ios" | null;

/**
 * What to offer for installing, if anything. A browser that can install shows its own dialog when we ask ("prompt"). An
 * iPhone has no such dialog, so it gets the three steps through the Share menu ("ios"). Someone who has already installed
 * it (opened from the home screen), waved it away recently, or whose browser cannot install, is left alone.
 */
export function installOffer(f: { installed: boolean; canPrompt: boolean; isIOS: boolean; hidden: boolean }): InstallOffer {
  if (f.installed || f.hidden) return null;
  if (f.canPrompt) return "prompt";
  if (f.isIOS) return "ios";
  return null;
}

// ------------------------------------------------------------------------------------------------ what each button does
export type NotifyChoice = "all" | "important";

/** The kind of notice that is worth interrupting someone for: a budget that is nearly used up or used up. */
export const IMPORTANT_KIND: NotificationType = "OVERSPENDING_ALERT";

interface Kind {
  type: NotificationType;
  enabled: boolean;
  channels: readonly Channel[];
}

const sameChannels = (a: readonly Channel[], b: readonly Channel[]) => a.length === b.length && a.every((c) => b.includes(c));

/**
 * The changes each choice makes, one per kind, and none where nothing changes:
 *  - "all": every kind on, and sent to this phone.
 *  - "important": only the budget warnings on and sent to this phone; the other kinds are switched off (their other settings
 *    are left as they were, so switching one back on later in Settings brings its old channels back).
 */
export function planChoice(choice: NotifyChoice, kinds: readonly Kind[]): { type: NotificationType; changes: PrefChanges }[] {
  const out: { type: NotificationType; changes: PrefChanges }[] = [];
  for (const kind of kinds) {
    const wanted = choice === "all" || kind.type === IMPORTANT_KIND;
    const changes: PrefChanges = {};
    if (wanted) {
      if (!kind.enabled) changes.enabled = true;
      const channels = withChannel(kind.channels, "PUSH", true);
      if (!sameChannels(channels, kind.channels)) changes.channels = channels;
    } else if (kind.enabled) {
      changes.enabled = false;
    }
    if (Object.keys(changes).length > 0) out.push({ type: kind.type, changes });
  }
  return out;
}

/**
 * The changes that send every reminder that is switched ON to the person’s email as well (or stop sending them there).
 * A kind they switched off is left alone, and so is every other channel.
 */
export function planEmail(on: boolean, kinds: readonly Kind[]): { type: NotificationType; changes: PrefChanges }[] {
  const out: { type: NotificationType; changes: PrefChanges }[] = [];
  for (const kind of kinds) {
    if (!kind.enabled) continue;
    const channels = withChannel(kind.channels, "EMAIL", on);
    if (!sameChannels(channels, kind.channels)) out.push({ type: kind.type, changes: { channels } });
  }
  return out;
}

/** Are all the reminders that are on also going to the email? (False when none is on: there is nothing to say yes to.) */
export const emailsAll = (kinds: readonly Kind[]): boolean => {
  const on = kinds.filter((k) => k.enabled);
  return on.length > 0 && on.every((k) => k.channels.includes("EMAIL"));
};
