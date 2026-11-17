"use client";

import { useEffect } from "react";
import { refCookieToSet, refFromCookieHeader } from "@/lib/ref";

/** Remembers ?ref=tiktok (and friends) from the first link someone arrives by. Draws nothing. A blocked cookie just means no credit is recorded. */
export function RefCapture() {
  useEffect(() => {
    try {
      const cookie = refCookieToSet(window.location.search, refFromCookieHeader(document.cookie), window.location.protocol === "https:");
      if (cookie) document.cookie = cookie;
    } catch {
      // storage blocked: nothing is remembered, and nothing breaks
    }
  }, []);
  return null;
}
