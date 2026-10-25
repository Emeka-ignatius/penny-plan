/**
 * Remembers, on this phone only, that a "do you want to...?" card was answered, so it is not shown again. "Not now" hides
 * a card for a while; finishing it hides it for good. Every read and write is wrapped, because private windows and
 * blocked storage throw, and a nudge must never break the Home screen.
 */
type Store = Pick<Storage, "getItem" | "setItem">;
type Saved = { done?: boolean; until?: number };

const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;

export function promptMemory(key: string, snoozeMs: number = TWO_WEEKS) {
  const read = (store: Store): Saved => {
    try {
      const raw = store.getItem(key);
      return raw ? (JSON.parse(raw) as Saved) : {};
    } catch {
      return {};
    }
  };
  const write = (store: Store, value: Saved) => {
    try {
      store.setItem(key, JSON.stringify(value));
    } catch {
      // not remembered; the card may show again next visit, which is harmless
    }
  };
  return {
    /** True when the card should stay hidden right now. */
    hidden: (store: Store, now: number = Date.now()): boolean => {
      const saved = read(store);
      return saved.done === true || (typeof saved.until === "number" && saved.until > now);
    },
    snooze: (store: Store, now: number = Date.now()) => write(store, { until: now + snoozeMs }),
    finish: (store: Store) => write(store, { done: true }),
  };
}
