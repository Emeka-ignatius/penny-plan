"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { businessArea } from "@/lib/i18n/areas/business";
import { onboardingArea } from "@/lib/i18n/areas/onboarding";
import { friendlyError } from "@/lib/messages/messages";
import { useBusiness, useUpdateBusiness } from "@/lib/queries/business";
import { useMe, useUpdateMe } from "@/lib/queries/me";
import { useApp } from "../../_components/app-provider";
import { effectiveUse, type UseFor } from "../../_lib/onboarding-path";
import { planUseForChange, type BusinessNow } from "../../_lib/use-for-change";
import { useCopy } from "../../_lib/use-t";
import { ChoiceTile, useSettingsCopy } from "./parts";

const USES = ["PERSONAL", "BUSINESS", "BOTH"] as const satisfies readonly UseFor[];

/**
 * "What I use PennyPlan for": where the app opens and where a plain WhatsApp message goes. Changing it never deletes anything.
 * Shown only where the server has Business mode.
 */
export function UseForCard() {
  const copy = useCopy(onboardingArea);
  const b = useCopy(businessArea);
  const t = useSettingsCopy();
  const { lang } = useApp();
  const router = useRouter();
  const me = useMe();
  const update = useUpdateMe();
  const business = useBusiness();
  const updateBusiness = useUpdateBusiness();
  const [asking, setAsking] = useState<{ kind: "off" } | { kind: "resume"; useFor: "BUSINESS" | "BOTH" } | null>(null);

  if (!me.data || !business.data?.available) return null;
  const found = business.data.business;
  const now: BusinessNow = !found ? "none" : found.paused ? "paused" : "on";
  const current = effectiveUse(me.data.useFor, now === "on").toUpperCase() as UseFor;
  const busy = update.isPending || updateBusiness.isPending;

  async function run(work: () => Promise<unknown>) {
    try {
      await work();
      setAsking(null);
      toast(t.settingSaved, { duration: 2500 });
    } catch (error) {
      const message = friendlyError(error, lang);
      toast(message.title, { description: message.body });
    }
  }

  const save = (useFor: UseFor) => run(() => update.mutateAsync({ useFor }));
  const setPausedThenSave = (paused: boolean, useFor: UseFor) =>
    run(async () => {
      await updateBusiness.mutateAsync({ paused });
      await update.mutateAsync({ useFor });
    });

  function choose(value: UseFor) {
    if (value === current) return setAsking(null);
    const plan = planUseForChange(value, now);
    if (plan.kind === "save") return void save(plan.useFor);
    if (plan.kind === "create") return router.push(`/app/settings/business?use=${plan.useFor}`);
    setAsking(plan.kind === "ask-off" ? { kind: "off" } : { kind: "resume", useFor: plan.useFor });
  }

  return (
    <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
      <h2 className="text-label-md">{b.useLabel}</h2>
      <div role="group" aria-label={b.useLabel} className="grid grid-cols-3 gap-2">
        {USES.map((value) => (
          <ChoiceTile key={value} selected={current === value} disabled={busy} onClick={() => choose(value)}>
            <span className="flex min-h-[64px] w-full flex-col items-start justify-start text-left">
              <span className="text-label-lg">{copy.uses[value].label}</span>
              <span className="mt-0.5 text-body-sm font-normal opacity-80">{copy.uses[value].hint}</span>
            </span>
          </ChoiceTile>
        ))}
      </div>
      {/* B2-BusinessSettings: the way to add your own money from business only, and what the other two answers mean */}
      {!asking && current === "BUSINESS" && (
        <Button type="button" size="app" variant="ghost" block disabled={busy} onClick={() => choose("BOTH")}>
          {b.trackOwnToo}
        </Button>
      )}
      {!asking && current !== "BUSINESS" && found && (
        <p role="status" className="text-body-sm text-pp-ink-muted">
          {current === "BOTH" ? b.useNoteBoth : b.useNotePersonal}
        </p>
      )}

      {asking && (
        <div role="group" aria-label={asking.kind === "off" ? b.useOffTitle : b.useResumeTitle} className="space-y-2 rounded-pp-md bg-pp-sunken p-3">
          <p className="text-title-md">{asking.kind === "off" ? b.useOffTitle : b.useResumeTitle}</p>
          <p className="text-body-sm text-pp-ink-muted">{b.useOffBody}</p>
          <div className="grid grid-cols-2 gap-2">
            {asking.kind === "off" ? (
              <>
                <Button type="button" size="app" disabled={busy} onClick={() => void setPausedThenSave(true, "PERSONAL")}>
                  {b.useOffYes}
                </Button>
                <Button type="button" size="app" variant="outline" disabled={busy} onClick={() => void save("BOTH")}>
                  {b.useOffKeep}
                </Button>
              </>
            ) : (
              <>
                <Button type="button" size="app" disabled={busy} onClick={() => void setPausedThenSave(false, asking.useFor)}>
                  {b.useResumeYes}
                </Button>
                <Button type="button" size="app" variant="outline" disabled={busy} onClick={() => setAsking(null)}>
                  {b.useCancel}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
