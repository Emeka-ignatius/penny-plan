"use client";

import { CircleCheckBig, CloudOff, Download, RefreshCw, TriangleAlert, WifiOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { friendlyError } from "@/lib/messages/messages";
import { useApp } from "../../_components/app-provider";
import { useInstall } from "../../_lib/use-install";
import { PageHeader, useSettingsCopy } from "./parts";

/**
 * What is on this phone: entries are saved here first, so logging works with no signal. Shows whether everything has
 * been sent, lets the person send what is waiting, and offers installing PennyPlan to the home screen. Nothing here can
 * remove an entry that has not been sent.
 */
export function PhoneScreen() {
  const t = useSettingsCopy();
  const { copy, lang, diary, syncAndRefresh } = useApp();
  const install = useInstall();
  const [sending, setSending] = useState(false);
  const { online, counts } = diary;

  async function sendNow() {
    setSending(true);
    try {
      const outcome = await syncAndRefresh();
      if (outcome?.state === "synced") toast(t.sentNow, { duration: 3000 });
    } catch (error) {
      const message = friendlyError(error, lang);
      toast(message.title, { description: message.body });
    } finally {
      setSending(false);
    }
  }

  const rows = [
    online ? { icon: <CircleCheckBig aria-hidden size={22} strokeWidth={1.75} className="text-pp-income" />, text: t.phoneOnline } : { icon: <WifiOff aria-hidden size={22} strokeWidth={1.75} className="text-pp-warning" />, text: t.phoneOffline },
    counts.pending > 0 ? { icon: <CloudOff aria-hidden size={22} strokeWidth={1.75} className="text-pp-warning" />, text: copy.waitingToSend(counts.pending) } : { icon: <CircleCheckBig aria-hidden size={22} strokeWidth={1.75} className="text-pp-income" />, text: copy.allSaved },
    ...(counts.rejected > 0 ? [{ icon: <TriangleAlert aria-hidden size={22} strokeWidth={1.75} className="text-pp-warning" />, text: copy.needLook(counts.rejected) }] : []),
  ];

  return (
    <main className="space-y-5">
      <PageHeader title={t.phoneTitle} intro={t.phoneIntro} />

      <Card className="space-y-4 rounded-pp-lg p-4 shadow-none">
        <ul className="space-y-3" role="status">
          {rows.map((r) => (
            <li key={r.text} className="flex items-center gap-3 text-body-md">
              {r.icon}
              {r.text}
            </li>
          ))}
        </ul>
        {counts.pending > 0 && (
          <Button type="button" size="app" block loading={sending} disabled={!online} onClick={() => void sendNow()} className="gap-2">
            <RefreshCw aria-hidden strokeWidth={1.75} />
            {sending ? t.sendingNow : t.sendNow}
          </Button>
        )}
      </Card>

      <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
        <div>
          <h2 className="text-body-md font-semibold">{t.installTitle}</h2>
          <p className="text-body-sm text-pp-ink-muted">{install.installed ? t.installedLine : install.isIOS && !install.canPrompt ? t.installIOS : t.installHint}</p>
        </div>
        {!install.installed && install.canPrompt && (
          <Button type="button" size="app" variant="tonal" block onClick={() => void install.prompt()} className="gap-2">
            <Download aria-hidden strokeWidth={1.75} />
            {t.installButton}
          </Button>
        )}
      </Card>
    </main>
  );
}
