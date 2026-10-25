import { promptMemory } from "@/lib/prompt-memory";

/**
 * When to offer "sign in with your fingerprint or face". Kept on this phone only: it is a per-person nudge, not data.
 * "Not now" hides the card for two weeks; a saved passkey hides it for good (see lib/prompt-memory.ts).
 */
const memory = promptMemory("pp-passkey-prompt");

/** True when the card should stay hidden right now. */
export const promptHidden = memory.hidden;
export const snoozePrompt = memory.snooze;
export const finishPrompt = memory.finish;
