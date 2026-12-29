"use client";

import { useEffect, useState } from "react";
import { saveBusiness, savedBusiness, type SavedBusinessAnswer } from "@/lib/offline-sync/saved-business";
import { businessSells, useBusiness } from "@/lib/queries/business";
import { useMe } from "@/lib/queries/me";
import { useApp } from "../_components/app-provider";
import { resolveMyBusiness, type MyBusiness } from "./my-business";

/** The business for the business screens: the server's answer, remembered on the phone, or the phone's memory with no signal. See `resolveMyBusiness`. */
export function useMyBusiness(): MyBusiness {
  const { diary } = useApp();
  const query = useBusiness();
  const userId = useMe().data?.id;
  const [saved, setSaved] = useState<SavedBusinessAnswer | undefined>(undefined); // undefined: not read yet

  useEffect(() => {
    if (diary.owner !== "ok") return;
    let live = true;
    void savedBusiness(diary.db).then((answer) => live && setSaved(answer));
    return () => {
      live = false;
    };
  }, [diary.db, diary.owner]);

  // Remember what the server said (only for the person this phone belongs to; `saveBusiness` checks that).
  const answer = query.data;
  useEffect(() => {
    if (!answer || diary.owner !== "ok" || !userId) return;
    const b = answer.business;
    void saveBusiness(diary.db, userId, b ? { name: b.name, startedOn: b.startedOn, openingCashKobo: b.openingCashKobo, paused: b.paused, sells: businessSells(b) } : null);
  }, [answer, diary.db, diary.owner, userId]);

  const fromServer: SavedBusinessAnswer | undefined = answer ? { business: answer.business ? { name: answer.business.name, startedOn: answer.business.startedOn, openingCashKobo: answer.business.openingCashKobo, paused: answer.business.paused, sells: businessSells(answer.business) } : null } : undefined;
  return resolveMyBusiness({ answer: fromServer, failed: query.isError, saved });
}
