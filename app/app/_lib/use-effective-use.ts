"use client";

import { useMe } from "@/lib/queries/me";
import { effectiveUse } from "./onboarding-path";
import { useMyBusiness } from "./use-my-business";

/** What the app should treat this person as, from what they said and whether their business is on. See `effectiveUse`. */
export function useEffectiveUse(): "personal" | "business" | "both" {
  const me = useMe();
  const my = useMyBusiness();
  return effectiveUse(me.data?.useFor, my.status === "on");
}
