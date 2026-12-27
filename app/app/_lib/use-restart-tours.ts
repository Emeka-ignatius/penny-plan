"use client";

import { useRouter } from "next/navigation";
import { useMe, useSaveToursSeen } from "@/lib/queries/me";
import { clearDeviceSeen } from "@/lib/tour/tour-logic";
import { useEffectiveUse } from "./use-effective-use";

/**
 * "Take the tour again": forgets which tours were seen, on the account and then on this phone, and goes to Home (the Business
 * home for a business-only person), where the first tour starts. The account is cleared FIRST: it needs a connection, and if that fails nothing has changed (clearing
 * only this phone would not work anyway, since the account would still say "seen").
 */
export function useRestartTours() {
  const me = useMe();
  const save = useSaveToursSeen();
  const router = useRouter();
  const use = useEffectiveUse();
  return {
    busy: save.isPending,
    restart: async () => {
      if (!me.data) throw new Error("not signed in yet");
      await save.mutateAsync([]);
      clearDeviceSeen(localStorage, me.data.id);
      router.push(use === "business" ? "/app/business" : "/app");
    },
  };
}
