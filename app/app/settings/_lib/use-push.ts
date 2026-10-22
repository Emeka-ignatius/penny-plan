"use client";

import { useCallback, useEffect, useState } from "react";
import { removePushSubscription, savePushSubscription } from "@/lib/queries/push";
import { pushSupport, toApiSubscription, urlBase64ToUint8Array, type PushSupport } from "./push";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export type Permission = "default" | "granted" | "denied";

export interface PushState {
  /** false until the phone has been looked at (the first paint must not guess) */
  ready: boolean;
  support: PushSupport;
  permission: Permission;
  /** this phone has a live subscription */
  subscribed: boolean;
  busy: boolean;
}

/**
 * This phone's notification state and the two things a person can do about it. `enable` must be called from a tap (the
 * browser only asks for permission then). Both undo their own first step if a later one fails, so what the phone thinks
 * and what the server thinks never disagree for long. A phone that was subscribed is quietly told to the server again
 * each time this is used, which keeps its address fresh if the browser changed it.
 */
export function usePush() {
  const [state, setState] = useState<PushState>({ ready: false, support: "unavailable", permission: "default", subscribed: false, busy: false });

  const look = useCallback(async () => {
    const hasServiceWorker = "serviceWorker" in navigator;
    const registration = hasServiceWorker ? await navigator.serviceWorker.getRegistration() : undefined;
    const support = pushSupport({
      hasServiceWorker,
      hasPushManager: "PushManager" in window,
      hasNotification: "Notification" in window,
      isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent),
      standalone: window.matchMedia("(display-mode: standalone)").matches,
      hasKey: KEY.length > 0,
      workerRegistered: !!registration,
    });
    const permission: Permission = "Notification" in window ? Notification.permission : "denied";
    const existing = support === "ready" && permission === "granted" ? await registration?.pushManager.getSubscription() : null;
    setState((s) => ({ ...s, ready: true, support, permission, subscribed: !!existing }));
    // Keep the server's copy fresh. Failing here is harmless (offline): the screen already shows the phone's own truth.
    const body = existing && toApiSubscription(existing.toJSON());
    if (body) void savePushSubscription(body).catch(() => undefined);
  }, []);

  useEffect(() => {
    void look();
  }, [look]);

  /** Ask permission, subscribe this phone, and tell the API. Throws the API's problem so the screen can say it kindly. */
  const enable = useCallback(async (): Promise<"on" | "blocked"> => {
    setState((s) => ({ ...s, busy: true }));
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState((s) => ({ ...s, permission }));
        return "blocked";
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription = (await registration.pushManager.getSubscription()) ?? (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(KEY) }));
      const body = toApiSubscription(subscription.toJSON());
      if (!body) throw new Error("The phone did not give a usable address");
      try {
        await savePushSubscription(body);
      } catch (error) {
        await subscription.unsubscribe().catch(() => undefined); // the server does not know it, so the phone must not keep it
        throw error;
      }
      setState((s) => ({ ...s, permission: "granted", subscribed: true }));
      return "on";
    } finally {
      setState((s) => ({ ...s, busy: false }));
    }
  }, []);

  /** Stop on this phone. The phone is released first, so it is off even if the server cannot be reached; the server then forgets it. */
  const disable = useCallback(async (): Promise<void> => {
    setState((s) => ({ ...s, busy: true }));
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();
      if (!subscription) return setState((s) => ({ ...s, subscribed: false }));
      const { endpoint } = subscription;
      await subscription.unsubscribe();
      setState((s) => ({ ...s, subscribed: false }));
      await removePushSubscription(endpoint).catch(() => undefined); // if this fails the server finds the address dead on its next push and stops by itself
    } finally {
      setState((s) => ({ ...s, busy: false }));
    }
  }, []);

  return { ...state, enable, disable };
}
