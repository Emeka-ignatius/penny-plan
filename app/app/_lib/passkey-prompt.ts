/**
 * When to offer "sign in with your fingerprint or face". Kept on this phone only: it is a per-person nudge, not data.
 * "Not now" hides the card for two weeks; a saved passkey hides it for good. Every read and write is wrapped, because
 * private windows and blocked storage throw, and a nudge must never break the Home screen.
 */
const KEY = "pp-passkey-prompt";
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;

type Store = Pick<Storage, "getItem" | "setItem">;

const read = (store: Store): { done?: boolean; until?: number } => {
  try {
    const raw = store.getItem(KEY);
    return raw ? (JSON.parse(raw) as { done?: boolean; until?: number }) : {};
  } catch {
    return {};
  }
};

const write = (store: Store, value: { done?: boolean; until?: number }) => {
  try {
    store.setItem(KEY, JSON.stringify(value));
  } catch {
    // not remembered; the card may show again next visit, which is harmless
  }
};

/** True when the card should stay hidden right now. */
export const promptHidden = (store: Store, now: number = Date.now()): boolean => {
  const saved = read(store);
  return saved.done === true || (typeof saved.until === "number" && saved.until > now);
};

export const snoozePrompt = (store: Store, now: number = Date.now()) => write(store, { until: now + SNOOZE_MS });
export const finishPrompt = (store: Store) => write(store, { done: true });
