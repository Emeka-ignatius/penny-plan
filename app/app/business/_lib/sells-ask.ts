import { promptMemory } from "@/lib/prompt-memory";

/**
 * "What does De-Foodies sell?" for a business set up before the question existed (owner, 29 Dec 2026: asked once, calmly, never
 * blocking). Answered or "Not now", it is never asked again on this phone; it can always be answered in Business settings.
 */
export const sellsAskMemory = (userId: string) => promptMemory(`pp-ask-sells:${userId}`);

/**
 * Ask only when the SERVER said the business is on and has no answer: with no signal (an answer from the phone's memory) or while
 * loading, nothing is known, so nothing is asked. Logging is never held up by it.
 */
export const showSellsAsk = (f: { serverAnswered: boolean; on: boolean; sells: string | null; hidden: boolean }): boolean => f.serverAnswered && f.on && f.sells === null && !f.hidden;
