/**
 * Whether THIS browser has a fingerprint or face sign-in saved for PennyPlan. A website cannot ask the phone "do you hold
 * a passkey for me?" without showing the phone's own picker, so we remember it ourselves when one is saved or used, and
 * the sign-in page only offers the button when it is true. Every read and write is wrapped: private windows and blocked
 * storage throw, and a missing flag only means the button stays hidden (the email box still offers a saved passkey).
 */
const KEY = "pp-passkey-known";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const knowsPasskey = (store: Store): boolean => {
  try {
    return store.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

export const rememberPasskey = (store: Store) => {
  try {
    store.setItem(KEY, "1");
  } catch {
    // not remembered; harmless
  }
};

export const forgetPasskey = (store: Store) => {
  try {
    store.removeItem(KEY);
  } catch {
    // nothing to forget
  }
};
