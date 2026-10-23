"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { friendlyError } from "@/lib/messages/messages";
import { Bell, BellOff, CircleCheckBig, Send, TriangleAlert } from "lucide-react";
import { notifyTestCopy } from "@/lib/messages/notify-test-copy";
import { useMe } from "@/lib/queries/me";
import { useNotificationPrefs, useSendTestNotification, useUpdatePref, type NotificationType, type PrefChanges } from "@/lib/queries/notifications";
import { useApp } from "../../_components/app-provider";
import { describeTest } from "../_lib/notify-test";
import { usePush } from "../_lib/use-push";
import { DEFAULT_QUIET, hasChannel, sharedQuiet, validQuiet, withChannel } from "../_lib/settings";
import { PageHeader, ReadProblem, SwitchRow, useSettingsCopy } from "./parts";

type Pref = NonNullable<ReturnType<typeof useNotificationPrefs>["data"]>[number];

/**
 * What PennyPlan reminds you about, where it goes, and when to leave you alone. Each kind can be switched off; email is
 * the one place they go today, and only if the sign-in has an email. Quiet hours are one setting for all of them. Anything
 * this screen does not manage (like which other channels are on) is left exactly as it was.
 */
export function NotificationsScreen() {
  const t = useSettingsCopy();
  const { lang, copy } = useApp();
  const prefs = useNotificationPrefs();
  const me = useMe();
  const update = useUpdatePref();
  const push = usePush();
  const test = useSendTestNotification();

  // What the person just tapped shows at once; the server's answer replaces it a moment later.
  const [shown, setShown] = useState<Partial<Record<NotificationType, Partial<Pref>>>>({});

  const [quietOn, setQuietOn] = useState(false);
  const [start, setStart] = useState<string>(DEFAULT_QUIET.start);
  const [end, setEnd] = useState<string>(DEFAULT_QUIET.end);
  const [quietProblem, setQuietProblem] = useState<string | null>(null);
  const [quietBusy, setQuietBusy] = useState(false);

  useEffect(() => {
    if (!prefs.data) return;
    const q = sharedQuiet(prefs.data);
    setQuietOn(!!q);
    if (q) {
      setStart(q.start);
      setEnd(q.end);
    }
  }, [prefs.data]);

  const failed = (error: unknown) => {
    const message = friendlyError(error, lang);
    toast(message.title, { description: message.body });
  };

  async function change(type: NotificationType, changes: PrefChanges, optimistic: Partial<Pref>) {
    setShown((s) => ({ ...s, [type]: { ...s[type], ...optimistic } }));
    try {
      await update.mutateAsync({ type, changes });
    } catch (error) {
      failed(error);
    } finally {
      setShown((s) => {
        const { [type]: _gone, ...rest } = s;
        return rest;
      });
    }
  }

  async function turnOnPush() {
    try {
      if ((await push.enable()) === "on") toast(t.pushOnToast, { duration: 2500 });
    } catch (error) {
      failed(error);
    }
  }

  async function sendTest() {
    try {
      await test.mutateAsync();
    } catch (error) {
      failed(error);
    }
  }

  async function turnOffPush() {
    try {
      await push.disable();
      toast(t.pushOffToast, { duration: 2500 });
    } catch (error) {
      failed(error);
    }
  }

  async function saveQuiet(hours: { start: string; end: string } | null) {
    if (hours && !validQuiet(hours)) return setQuietProblem(t.quietBad);
    setQuietProblem(null);
    setQuietBusy(true);
    try {
      await Promise.all((prefs.data ?? []).map((p) => update.mutateAsync({ type: p.type, changes: { quietHours: hours } })));
      toast(hours ? t.quietSaved : t.settingSaved, { duration: 2500 });
    } catch (error) {
      failed(error);
    } finally {
      setQuietBusy(false);
    }
  }

  if (prefs.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="h-96 rounded-pp-lg" />;
  if (prefs.isError) return <ReadProblem error={prefs.error} onRetry={() => void prefs.refetch()} retrying={prefs.isFetching} />;

  const hasEmail = !!me.data?.email;

  return (
    <main className="space-y-5">
      <PageHeader title={t.notifTitle} intro={t.notifIntro} />
      <p className="-mt-2 text-body-sm text-pp-ink-muted">{t.notifNote}</p>

      {push.ready && (
        <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
          <div className="flex items-center gap-3">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink-muted">
              {push.subscribed ? <Bell size={22} strokeWidth={1.75} /> : <BellOff size={22} strokeWidth={1.75} />}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-body-md font-semibold">{t.pushTitle}</h2>
              <p role="status" className="text-body-sm text-pp-ink-muted">
                {push.support === "install-first" ? t.pushInstallFirst : push.support === "unsupported" ? t.pushUnsupported : push.support === "not-configured" ? notifyTestCopy.pushNotConfigured : push.support === "unavailable" ? t.pushUnavailable : push.permission === "denied" ? t.pushBlocked : push.subscribed ? t.pushOn : t.pushOff}
              </p>
            </div>
          </div>
          {push.support === "ready" && push.permission !== "denied" && (
            <Button type="button" size="app" block variant={push.subscribed ? "secondary" : "default"} loading={push.busy} onClick={() => void (push.subscribed ? turnOffPush() : turnOnPush())}>
              {push.subscribed ? t.pushTurnOff : t.pushTurnOn}
            </Button>
          )}
        </Card>
      )}

      <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink-muted">
            <Send size={22} strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-body-md font-semibold">{notifyTestCopy.title}</h2>
            <p className="text-body-sm text-pp-ink-muted">{notifyTestCopy.hint}</p>
          </div>
        </div>
        <Button type="button" size="app" block variant="secondary" loading={test.isPending} onClick={() => void sendTest()}>
          {test.isPending ? notifyTestCopy.sending : notifyTestCopy.send}
        </Button>
        {test.data && (
          <ul role="status" aria-live="polite" className="space-y-2">
            {describeTest(test.data, me.data?.email ?? null).map((row) => (
              <li key={row.channel} className="flex items-start gap-2 text-body-md">
                {row.ok ? <CircleCheckBig aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pp-income" /> : <TriangleAlert aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pp-warning" />}
                {row.text}
              </li>
            ))}
          </ul>
        )}
        <p className="text-body-sm text-pp-ink-subtle">{notifyTestCopy.when}</p>
      </Card>

      {prefs.data.map((base) => {
        const p = { ...base, ...shown[base.type] };
        const info = t.notifTypes[p.type];
        return (
          <Card key={p.type} className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
            <SwitchRow id={`n-${p.type}`} title={info.name} hint={info.hint} checked={p.enabled} onChange={(on) => void change(p.type, { enabled: on }, { enabled: on })} />
            {p.enabled && push.support === "ready" && (
              <SwitchRow
                id={`n-${p.type}-phone`}
                title={t.pushPerKind}
                checked={push.subscribed && hasChannel(p.channels, "PUSH")}
                disabled={!push.subscribed}
                note={push.subscribed ? undefined : t.pushTurnOnFirst}
                onChange={(on) => {
                  const channels = withChannel(p.channels, "PUSH", on);
                  void change(p.type, { channels }, { channels });
                }}
              />
            )}
            {p.enabled && (
              <SwitchRow
                id={`n-${p.type}-email`}
                title={t.notifEmail}
                checked={hasChannel(p.channels, "EMAIL")}
                disabled={!hasEmail}
                note={hasEmail ? undefined : t.notifEmailNeeded}
                onChange={(on) => {
                  const channels = withChannel(p.channels, "EMAIL", on);
                  void change(p.type, { channels }, { channels });
                }}
              />
            )}
          </Card>
        );
      })}

      <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
        <SwitchRow
          id="quiet"
          title={t.quietTitle}
          hint={quietOn ? t.quietHint : t.quietSwitch}
          checked={quietOn}
          disabled={quietBusy}
          onChange={(on) => {
            setQuietOn(on);
            setQuietProblem(null);
            if (!on) void saveQuiet(null); // switching off needs no times: it takes effect now
          }}
        />
        {quietOn && (
          <div className="space-y-3 px-4 py-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="quiet-from" className="text-label-md">
                  {t.quietFrom}
                </Label>
                <Input id="quiet-from" type="time" value={start} onChange={(e) => setStart(e.target.value)} className="pp-num h-[52px] rounded-lg px-[14px] text-base" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="quiet-until" className="text-label-md">
                  {t.quietUntil}
                </Label>
                <Input id="quiet-until" type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="pp-num h-[52px] rounded-lg px-[14px] text-base" />
              </div>
            </div>
            {quietProblem && (
              <p role="alert" className="text-body-sm text-pp-warning">
                {quietProblem}
              </p>
            )}
            <Button type="button" size="app" block loading={quietBusy} onClick={() => void saveQuiet({ start, end })}>
              {quietBusy ? copy.saving : t.quietSave}
            </Button>
          </div>
        )}
      </Card>
    </main>
  );
}
