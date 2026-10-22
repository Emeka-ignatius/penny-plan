"use client";

import { useEffect } from "react";

/** The browser offers "install this app" once per page load. It is kept here so Settings can still offer it later. */
export interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
declare global {
  interface Window {
    __ppInstall?: InstallEvent | null;
  }
}

/** Registers the service worker that lets the diary open offline, and keeps the install offer for later. Production only for the worker: in development it would serve stale files. */
export function RegisterServiceWorker() {
  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      window.__ppInstall = e as InstallEvent;
      window.dispatchEvent(new Event("pp-install-ready"));
    };
    const used = () => {
      window.__ppInstall = null;
      window.dispatchEvent(new Event("pp-install-ready"));
    };
    window.addEventListener("beforeinstallprompt", keep);
    window.addEventListener("appinstalled", used);

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", keep);
      window.removeEventListener("appinstalled", used);
    };
  }, []);
  return null;
}
