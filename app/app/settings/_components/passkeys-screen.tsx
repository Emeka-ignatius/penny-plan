"use client";

import { Fingerprint, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { friendlyError } from "@/lib/messages/messages";
import { useCopy } from "@/app/app/_lib/use-t";
import { passkeyArea } from "@/lib/i18n/areas/passkey";
import { forgetPasskey, rememberPasskey } from "@/lib/passkey-known";
import { usePasskeyActions, usePasskeys } from "@/lib/queries/passkeys";
import { useApp } from "../../_components/app-provider";
import { describePasskey } from "../_lib/passkeys";
import { PageHeader, ReadProblem } from "./parts";

/** Whether this phone can unlock a fingerprint or face sign-in at all (it needs a screen lock). Unknown until it answers. */
function useCanSavePhone(): boolean | null {
  const [can, setCan] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    const answer = (value: boolean) => live && setCan(value);
    if (typeof PublicKeyCredential === "undefined") answer(false);
    else PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(answer, () => answer(false));
    return () => {
      live = false;
    };
  }, []);
  return can;
}

/**
 * The fingerprint or face sign-ins saved for this person: see them, save this phone, remove one. Removing is safe, since
 * Google and the email link always work, and nothing about the diary changes. Removing asks once, in place.
 */
export function PasskeysScreen() {
  const copy = useCopy(passkeyArea);
  const { lang } = useApp();
  const list = usePasskeys();
  const { add, remove } = usePasskeyActions();
  const canSave = useCanSavePhone();
  const [asking, setAsking] = useState<string | null>(null);

  const say = (error: unknown) => {
    const message = friendlyError(error, lang);
    toast(message.title, { description: message.body });
  };

  async function save() {
    try {
      const outcome = await add.mutateAsync();
      if (outcome === "saved" || outcome === "already") rememberPasskey(localStorage);
      toast(outcome === "saved" ? copy.added : outcome === "already" ? copy.alreadySaved : copy.stopped, { duration: outcome === "saved" ? 5000 : 3500 });
    } catch (error) {
      say(error);
    }
  }

  async function takeOut(id: string) {
    try {
      await remove.mutateAsync(id);
      if (list.data && list.data.length <= 1) forgetPasskey(localStorage); // none left: stop offering the button
      setAsking(null);
      toast(copy.removed, { duration: 4000 });
    } catch (error) {
      say(error);
    }
  }

  if (list.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="h-72 rounded-pp-lg" />;
  if (list.isError) return <ReadProblem error={list.error} onRetry={() => void list.refetch()} retrying={list.isFetching} />;

  const items = list.data;

  return (
    <main className="space-y-5">
      <PageHeader title={copy.rowTitle} intro={copy.manageIntro} />

      {items.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 rounded-pp-lg p-6 text-center shadow-none">
          <span aria-hidden className="grid size-14 place-items-center rounded-full bg-pp-sunken text-pp-ink-muted">
            <Fingerprint size={28} strokeWidth={1.75} />
          </span>
          <h2 className="text-title-md">{copy.emptyTitle}</h2>
          <p className="text-body-md text-pp-ink-muted">{copy.emptyBody}</p>
        </Card>
      ) : (
        <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
          <ul>
            {items.map((p) => {
              const { title, detail } = describePasskey(p, copy);
              const confirming = asking === p.id;
              return (
                <li key={p.id} className="space-y-3 px-4 py-3">
                  <div className="flex min-h-12 items-center gap-3">
                    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink-muted">
                      <Fingerprint size={22} strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-md font-semibold">{title}</p>
                      {detail && <p className="text-body-sm text-pp-ink-muted">{detail}</p>}
                    </div>
                    {!confirming && (
                      <Button type="button" variant="ghost" size="app" onClick={() => setAsking(p.id)} aria-label={`${copy.remove}: ${title}`}>
                        {copy.remove}
                      </Button>
                    )}
                  </div>
                  {confirming && (
                    <div role="group" aria-label={copy.removeAsk} className="space-y-2 rounded-pp-md bg-pp-sunken p-3">
                      <p className="text-body-md font-semibold">{copy.removeAsk}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <Button type="button" size="app" variant="destructive" loading={remove.isPending} onClick={() => void takeOut(p.id)}>
                          {copy.removeYes}
                        </Button>
                        <Button type="button" size="app" variant="secondary" disabled={remove.isPending} onClick={() => setAsking(null)}>
                          {copy.removeKeep}
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {canSave === false ? (
        <p role="status" className="rounded-pp-md bg-pp-warning-container p-3 text-body-sm">
          {copy.unsupported}
        </p>
      ) : (
        <Button type="button" size="app" block loading={add.isPending} disabled={canSave === null} onClick={() => void save()} className="gap-2">
          <Plus aria-hidden strokeWidth={2} />
          {add.isPending ? copy.working : copy.addThisPhone}
        </Button>
      )}

      <p className="text-center text-body-sm text-pp-ink-subtle">{copy.otherWays}</p>
    </main>
  );
}
