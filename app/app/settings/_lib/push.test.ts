import { describe, expect, it } from "vitest";
import { pushSupport, toApiSubscription, urlBase64ToUint8Array, type Facts } from "./push";

const ok: Facts = { hasServiceWorker: true, hasPushManager: true, hasNotification: true, isIOS: false, standalone: false, hasKey: true, workerRegistered: true };

describe("can this phone show notifications", () => {
  it("is ready when everything is there", () => expect(pushSupport(ok)).toBe("ready"));

  it("tells an iPhone user to add the app to the home screen first, not that it cannot work", () => {
    expect(pushSupport({ ...ok, isIOS: true, standalone: false })).toBe("install-first");
    expect(pushSupport({ ...ok, isIOS: true, standalone: false, hasPushManager: false })).toBe("install-first");
    expect(pushSupport({ ...ok, isIOS: true, standalone: true })).toBe("ready");
  });

  it("says unsupported for a browser with no push or no notifications", () => {
    expect(pushSupport({ ...ok, hasPushManager: false })).toBe("unsupported");
    expect(pushSupport({ ...ok, hasNotification: false })).toBe("unsupported");
    expect(pushSupport({ ...ok, hasServiceWorker: false })).toBe("unsupported");
  });

  it("says not-configured when this copy was built with no push key, and unavailable when the helper is not running (neither is the person's fault)", () => {
    expect(pushSupport({ ...ok, hasKey: false })).toBe("not-configured");
    expect(pushSupport({ ...ok, workerRegistered: false })).toBe("unavailable");
  });
});

describe("the public key for the browser", () => {
  it("turns base64url text into the right bytes", () => {
    expect([...urlBase64ToUint8Array("AQID")]).toEqual([1, 2, 3]);
    expect([...urlBase64ToUint8Array("-_8")]).toEqual([251, 255]); // url-safe letters, no padding
    expect(urlBase64ToUint8Array("").length).toBe(0);
  });

  it("makes a real VAPID key (65 bytes, starting 0x04) from its text form", () => {
    const sample = "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM";
    const bytes = urlBase64ToUint8Array(sample);
    expect(bytes.length).toBe(65);
    expect(bytes[0]).toBe(4);
  });
});

describe("what we tell the API about the browser's subscription", () => {
  it("passes only the address and the two keys", () => {
    expect(toApiSubscription({ endpoint: "https://fcm.googleapis.com/fcm/send/x", keys: { p256dh: "a", auth: "b" }, extra: 1 } as never)).toEqual({ endpoint: "https://fcm.googleapis.com/fcm/send/x", keys: { p256dh: "a", auth: "b" } });
  });
  it("is null when anything is missing, so nothing half-made is sent", () => {
    expect(toApiSubscription({})).toBeNull();
    expect(toApiSubscription({ endpoint: "https://x" })).toBeNull();
    expect(toApiSubscription({ endpoint: "https://x", keys: { p256dh: "a" } })).toBeNull();
  });
});
