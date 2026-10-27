import { promptMemory } from "@/lib/prompt-memory";

/** "Log it on WhatsApp": kept on this phone only. Tapping "Set it up" or "Not now" hides the card for two weeks; linking a number hides it for good. */
const memory = promptMemory("pp-whatsapp-prompt");
export const whatsappPromptHidden = memory.hidden;
export const snoozeWhatsappPrompt = memory.snooze;
export const finishWhatsappPrompt = memory.finish;

/** Should the card show? WhatsApp must be switched on for this copy of PennyPlan, nothing linked yet, and the person has not waved it away. */
export const showWhatsappCard = (f: { available: boolean; linked: boolean; hidden: boolean }): boolean => f.available && !f.linked && !f.hidden;
