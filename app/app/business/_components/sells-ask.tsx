"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { BusinessSells } from "@/lib/business/business-sells";
import { businessArea } from "@/lib/i18n/areas/business";
import { friendlyError } from "@/lib/messages/messages";
import { businessSells, useBusiness, useUpdateBusiness } from "@/lib/queries/business";
import { useMe } from "@/lib/queries/me";
import { useApp } from "../../_components/app-provider";
import { SellsPicker } from "../../_components/sells-picker";
import { useCopy } from "../../_lib/use-t";
import { sellsAskMemory, showSellsAsk } from "../_lib/sells-ask";

/**
 * A calm card on the Business home for a business set up before "What you sell" was asked: pick one and Save, or "Not now". Asked
 * once (either answer ends it), never in the way of logging, and always answerable in Business settings.
 */
export function SellsAsk() {
  const b = useCopy(businessArea);
  const { lang } = useApp();
  const userId = useMe().data?.id;
  const state = useBusiness();
  const update = useUpdateBusiness();
  const [hidden, setHidden] = useState(true); // until the phone's memory is read
  const [pick, setPick] = useState<BusinessSells | null>(null);

  useEffect(() => {
    if (userId) setHidden(sellsAskMemory(userId).hidden(window.localStorage));
  }, [userId]);

  const business = state.data?.business ?? null;
  const show = showSellsAsk({ serverAnswered: !!state.data && !state.isError, on: !!business && !business.paused, sells: business ? businessSells(business) : null, hidden });
  if (!show || !business || !userId) return null;

  const done = () => {
    sellsAskMemory(userId).finish(window.localStorage);
    setHidden(true);
  };

  async function save() {
    if (!pick || update.isPending) return;
    try {
      await update.mutateAsync({ sells: pick });
      done();
      toast(b.sellsSaved, { duration: 3000 });
    } catch (error) {
      const message = friendlyError(error, lang); // the pick stays; they can try again or say Not now
      toast(message.title, { description: message.body });
    }
  }

  return (
    <Card role="region" aria-labelledby="sells-ask-title" className="space-y-3 rounded-pp-lg p-4 shadow-none">
      <div className="space-y-1">
        <h2 id="sells-ask-title" className="text-title-md">
          {b.sellsAskTitle(business.name)}
        </h2>
        <p className="text-body-sm text-pp-ink-muted">{b.sellsAskBody}</p>
      </div>
      <SellsPicker value={pick} onPick={setPick} b={b} labelId="sells-ask-title" />
      <div className="flex gap-2">
        <Button size="app" type="button" disabled={!pick} loading={update.isPending} onClick={() => void save()} className="flex-1">
          {b.sellsAskSave}
        </Button>
        <Button size="app" type="button" variant="ghost" disabled={update.isPending} onClick={done} className="flex-1">
          {b.sellsAskLater}
        </Button>
      </div>
    </Card>
  );
}
