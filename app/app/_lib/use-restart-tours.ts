"use client";

import { useRouter } from "next/navigation";
import { useMe, useSaveToursSeen } from "@/lib/queries/me";
import { clearDeviceSeen } from "@/lib/tour/tour-logic";

/**
 * "Take the tour again": forgets which tours were seen, on the account and then on this phone, and goes to Home, where the
 * first tour starts. The account is cleared FIRST: it needs a connection, and if that fails nothing has changed (clearing
 * only this phone would not work anyway, since the account would still say "seen").
 */
export function useRestartTours() {
  const me = useMe();
  const save = useSaveToursSeen();
  const router = useRouter();
  return {
    busy: save.isPending,
    restart: async () => {
      if (!me.data) throw new Error("not signed in yet");
      await save.mutateAsync([]);
      clearDeviceSeen(localStorage, me.data.id);
      router.push("/app");
    },
  };
}
