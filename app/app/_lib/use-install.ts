"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Can this app be installed on the home screen, and has it been? `canPrompt` is true when the browser has offered the
 * install; `isIOS` is for iPhones, which have no prompt and need the Share menu instead.
 */
export function useInstall() {
  const [canPrompt, setCanPrompt] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent));
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const sync = () => setCanPrompt(!!window.__ppInstall);
    sync();
    window.addEventListener("pp-install-ready", sync);
    return () => window.removeEventListener("pp-install-ready", sync);
  }, []);

  const prompt = useCallback(async (): Promise<"accepted" | "dismissed" | null> => {
    const offer = window.__ppInstall;
    if (!offer) return null;
    await offer.prompt();
    const { outcome } = await offer.userChoice;
    window.__ppInstall = null;
    setCanPrompt(false);
    return outcome;
  }, []);

  return { canPrompt, installed, isIOS, prompt };
}
