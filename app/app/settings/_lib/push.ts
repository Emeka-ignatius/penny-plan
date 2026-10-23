/**
 * Can this phone show PennyPlan notifications, and if not, why? Pure decisions over plain facts, so every case can be
 * tested; the browser calls live in use-push.ts.
 */
export type PushSupport =
  /** all there: the person can turn notifications on */
  | "ready"
  /** an iPhone only allows notifications for an app added to the home screen */
  | "install-first"
  /** this browser cannot do it at all */
  | "unsupported"
  /** this copy of the app was built with no push key: a setup problem on our side, not something to do on the phone */
  | "not-configured"
  /** the offline helper is not running (a development copy) */
  | "unavailable";

export interface Facts {
  hasServiceWorker: boolean;
  hasPushManager: boolean;
  hasNotification: boolean;
  isIOS: boolean;
  /** opened from the home screen, as an installed app */
  standalone: boolean;
  hasKey: boolean;
  /** the offline helper (service worker) is registered: it is what shows the notification */
  workerRegistered: boolean;
}

export function pushSupport(f: Facts): PushSupport {
  // iPhones: the browser tab has no push at all until the app is added to the home screen, so say that, not "unsupported".
  if (f.isIOS && !f.standalone) return "install-first";
  if (!f.hasServiceWorker || !f.hasPushManager || !f.hasNotification) return "unsupported";
  if (!f.hasKey) return "not-configured";
  if (!f.workerRegistered) return "unavailable";
  return "ready";
}

/** The public key as the browser wants it: base64url text turned into bytes. */
export function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=").replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** What to tell the API about a browser subscription, or null if the browser gave us something unusable. */
export function toApiSubscription(json: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }): { endpoint: string; keys: { p256dh: string; auth: string } } | null {
  const { endpoint, keys } = json;
  if (!endpoint || !keys?.p256dh || !keys.auth) return null;
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
}
