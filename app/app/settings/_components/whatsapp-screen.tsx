"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { friendlyError } from "@/lib/messages/messages";
import { useSetConsent } from "@/lib/queries/consents";
import { useWhatsAppActions, useWhatsAppLink } from "@/lib/queries/whatsapp";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { businessArea } from "@/lib/i18n/areas/business";
import { useEffectiveUse } from "../../_lib/use-effective-use";
import { useCopy } from "../../_lib/use-t";
import { PageHeader, ReadProblem, SwitchRow, useSettingsCopy } from "./parts";

const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

/**
 * Logging by WhatsApp: agree, get a code, send it from the number you want to use, and it links. While a code is waiting
 * this page watches, so it changes to "linked" the moment the message arrives. Only a number you prove is yours is ever linked.
 */
export function WhatsAppScreen() {
  const t = useSettingsCopy();
  const { lang, copy } = useApp();
  const status = useWhatsAppLink();
  const actions = useWhatsAppActions();
  const setConsent = useSetConsent();
  const b = useCopy(businessArea);
  const use = useEffectiveUse();

  // Say so once when a waiting code turns into a linked number.
  const wasWaiting = useRef(false);
  useEffect(() => {
    const data = status.data;
    if (!data) return;
    if (wasWaiting.current && data.linked) toast(t.whatsappLinkedToast, { duration: 3000 });
    wasWaiting.current = !!data.pending;
  }, [status.data, t.whatsappLinkedToast]);

  const failed = (error: unknown) => {
    const message = friendlyError(error, lang);
    toast(message.title, { description: message.body });
  };

  async function agree(granted: boolean) {
    try {
      await setConsent.mutateAsync({ purpose: "WHATSAPP_MESSAGING", granted });
      await status.refetch();
    } catch (error) {
      failed(error);
    }
  }

  async function link() {
    try {
      await actions.start.mutateAsync();
    } catch (error) {
      failed(error);
    }
  }

  async function unlink() {
    try {
      await actions.unlink.mutateAsync();
      toast(t.whatsappUnlinkedToast, { duration: 3000 });
    } catch (error) {
      failed(error);
    }
  }

  if (status.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="h-80 rounded-pp-lg" />;
  if (status.isError) return <ReadProblem error={status.error} onRetry={() => void status.refetch()} retrying={status.isFetching} />;
  const data = status.data;

  return (
    <main className="space-y-5">
      <PageHeader title={t.whatsappTitle} intro={t.whatsappIntro} />

      {!data.available ? (
        <p role="status" className="rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center text-body-md text-pp-ink-muted">
          {t.whatsappOff}
        </p>
      ) : (
        <>
          <Card className="overflow-hidden rounded-pp-lg p-0 shadow-none">
            <SwitchRow id="whatsapp-consent" title={t.whatsappAgreeTitle} hint={t.whatsappAgreeHint} checked={data.consent} disabled={setConsent.isPending} onChange={(on) => void agree(on)} />
          </Card>

          {data.consent && !data.linked && !data.pending && (
            <Button type="button" size="app" block loading={actions.start.isPending} onClick={() => void link()} className="gap-2">
              <MessageCircle aria-hidden strokeWidth={1.75} />
              {t.whatsappLinkButton}
            </Button>
          )}

          {data.consent && !data.linked && data.pending && (
            <Card className="space-y-4 rounded-pp-lg p-4 shadow-none">
              <div>
                <h2 className="text-body-md font-semibold">{t.whatsappCodeTitle}</h2>
                <p className="text-body-sm text-pp-ink-muted">{t.whatsappCodeHint}</p>
              </div>
              <p aria-label={data.pending.code.split("").join(" ")} className="pp-num rounded-pp-lg bg-pp-sunken py-4 text-center font-mono text-amount-hero tracking-[0.3em]">
                {data.pending.code}
              </p>
              <a href={data.pending.openUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ size: "app", block: true }), "gap-2")}>
                <MessageCircle aria-hidden strokeWidth={1.75} />
                {t.whatsappOpen}
              </a>
              <p role="status" className="text-center text-body-sm text-pp-ink-muted">
                {t.whatsappWaiting} {t.whatsappCodeUntil(clock(data.pending.expiresAt))}
              </p>
              <Button type="button" variant="ghost" size="app" block loading={actions.start.isPending} onClick={() => void link()}>
                {t.whatsappLinkButton}
              </Button>
            </Card>
          )}

          {data.linked && (
            <>
              <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
                <p className="flex items-center gap-2 text-body-md font-semibold">
                  <MessageCircle aria-hidden size={20} strokeWidth={1.75} className="text-pp-income" />
                  {t.whatsappLinkedLine(data.phoneMasked ?? "")}
                </p>
                {use === "business" && <p className="text-body-md">{b.ownWhatsAppNote}</p>}
                <h2 className="text-label-md">{t.whatsappTryTitle}</h2>
                <ul className="space-y-2">
                  {t.whatsappExamples.map((e) => (
                    <li key={e.say} className="flex flex-wrap items-baseline gap-x-2 rounded-pp-md bg-pp-sunken px-3 py-2.5">
                      <span className="pp-num font-mono text-body-md font-semibold">{e.say}</span>
                      <span className="text-body-sm text-pp-ink-muted">{e.means}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-body-sm text-pp-ink-muted">{t.whatsappUndoNote}</p>
              </Card>
              <Button type="button" variant="outline" size="app" block loading={actions.unlink.isPending} onClick={() => void unlink()}>
                {actions.unlink.isPending ? copy.saving : t.whatsappUnlink}
              </Button>
            </>
          )}
        </>
      )}
    </main>
  );
}
