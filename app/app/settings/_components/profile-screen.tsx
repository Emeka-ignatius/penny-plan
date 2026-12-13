"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { pickableLanguages } from "@/lib/i18n/languages";
import { friendlyError } from "@/lib/messages/messages";
import { useMe, useUpdateMe, type MeChanges } from "@/lib/queries/me";
import { useApp } from "../../_components/app-provider";
import { useT } from "../../_lib/use-t";
import { allZones, deviceZone, zoneChoices, zoneName } from "../_lib/settings";
import { ChoiceTile, PageHeader, ReadProblem, selectClass, useSettingsCopy } from "./parts";
import { UseForCard } from "./use-for-card";

const INCOME = ["DAILY", "WEEKLY", "MONTHLY", "IRREGULAR"] as const;

/**
 * Who you are to PennyPlan: your name, how money usually comes in, your language and your time zone. Choices save the
 * moment you tap them (and say so); the name saves with its own button. Email and phone belong to the sign-in.
 */
export function ProfileScreen() {
  const t = useSettingsCopy();
  const tt = useT();
  const { lang, copy } = useApp();
  const me = useMe();
  const update = useUpdateMe();
  const [name, setName] = useState("");
  const [bankName, setBankName] = useState("");

  useEffect(() => {
    if (me.data) setName(me.data.name ?? "");
  }, [me.data]);

  const device = useMemo(() => deviceZone(), []);
  const zones = useMemo(() => (me.data ? zoneChoices(me.data.timezone, device, allZones()) : []), [me.data, device]);

  async function save(changes: MeChanges) {
    try {
      await update.mutateAsync(changes);
      toast(t.settingSaved, { duration: 2500 });
    } catch (error) {
      // The box keeps what was typed; say what happened and what to do.
      const message = friendlyError(error, lang);
      toast(message.title, { description: message.body });
    }
  }

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    const next = name.trim();
    if (next && next !== (me.data?.name ?? "")) void save({ name: next });
  };

  const addBankName = (e: FormEvent) => {
    e.preventDefault();
    const next = bankName.trim().replace(/\s+/g, " ");
    const have = me.data?.bankNames ?? [];
    if (next.length < 2 || have.length >= 5 || have.some((n) => n.toLowerCase() === next.toLowerCase())) return setBankName("");
    setBankName("");
    void save({ bankNames: [...have, next] });
  };

  if (me.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="h-96 rounded-pp-lg" />;
  if (me.isError || !me.data) return <ReadProblem error={me.error} onRetry={() => void me.refetch()} retrying={me.isFetching} />;
  const data = me.data;
  const busy = update.isPending;

  return (
    <main className="space-y-5">
      <PageHeader title={t.profileTitle} />

      <Card className="space-y-4 rounded-pp-lg p-4 shadow-none">
        <form onSubmit={saveName} className="space-y-2">
          <Label htmlFor="profile-name" className="text-label-md">
            {t.nameLabel}
          </Label>
          <div className="flex gap-2">
            <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" className="h-[52px] min-w-0 flex-1 rounded-lg px-[14px] text-base" />
            <Button type="submit" size="app" loading={busy} disabled={!name.trim() || name.trim() === (data.name ?? "")}>
              {busy ? copy.saving : copy.save}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
        <form onSubmit={addBankName} className="space-y-2">
          <div>
            <Label htmlFor="profile-bank-name" className="text-label-md">
              {t.bankNamesLabel}
            </Label>
            <p className="text-body-sm text-pp-ink-muted">{t.bankNamesHint}</p>
          </div>
          {data.bankNames.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {data.bankNames.map((n) => (
                <li key={n} className="flex items-center gap-1 rounded-full bg-pp-sunken py-1 pl-3 pr-1 text-body-md">
                  {n}
                  <button type="button" aria-label={t.bankNameRemove(n)} disabled={busy} onClick={() => void save({ bankNames: data.bankNames.filter((x) => x !== n) })} className="grid size-8 place-items-center rounded-full text-pp-ink-muted hover:text-pp-ink">
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <Input id="profile-bank-name" value={bankName} onChange={(e) => setBankName(e.target.value)} maxLength={100} placeholder={t.bankNamePlaceholder} autoComplete="off" disabled={data.bankNames.length >= 5} className="h-[52px] min-w-0 flex-1 rounded-lg px-[14px] text-base" />
            <Button type="submit" size="app" loading={busy} disabled={bankName.trim().length < 2 || data.bankNames.length >= 5}>
              {t.bankNameAdd}
            </Button>
          </div>
          {data.bankNames.length >= 5 && <p className="text-body-sm text-pp-ink-muted">{t.bankNamesFull}</p>}
        </form>
      </Card>

      <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
        <h2 className="text-label-md">{t.incomeLabel}</h2>
        <div role="group" aria-label={t.incomeLabel} className="grid grid-cols-2 gap-2">
          {INCOME.map((value) => (
            <ChoiceTile key={value} selected={data.incomePattern === value} disabled={busy} onClick={() => data.incomePattern !== value && void save({ incomePattern: value })}>
              {t.incomeOptions[value]}
            </ChoiceTile>
          ))}
        </div>
      </Card>

      <UseForCard />

      <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
        <h2 className="text-label-md">{t.languageLabel}</h2>
        <div role="group" aria-label={t.languageLabel} className="grid grid-cols-2 gap-2">
          {pickableLanguages().map((language) => (
            <ChoiceTile key={language.code} selected={data.language === language.code} disabled={busy} onClick={() => data.language !== language.code && void save({ language: language.code })}>
              {language.nativeName}
            </ChoiceTile>
          ))}
        </div>
        {pickableLanguages().some((l) => l.status === "beta" && l.code === data.language) && <p className="text-body-sm text-pp-ink-muted">{tt("language.betaNote")}</p>}
      </Card>

      <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
        <div>
          <Label htmlFor="profile-zone" className="text-label-md">
            {t.zoneLabel}
          </Label>
          <p className="text-body-sm text-pp-ink-muted">{t.zoneHint}</p>
        </div>
        <select id="profile-zone" value={data.timezone} disabled={busy} onChange={(e) => e.target.value !== data.timezone && void save({ timezone: e.target.value })} className={selectClass}>
          {zones.map((zone) => (
            <option key={zone} value={zone}>
              {zoneName(zone)}
            </option>
          ))}
        </select>
        {device && device !== data.timezone && (
          <Button type="button" variant="tonal" size="app" disabled={busy} onClick={() => void save({ timezone: device })}>
            {t.zoneUsePhone(zoneName(device))}
          </Button>
        )}
      </Card>

      <Card className="space-y-1 rounded-pp-lg p-4 shadow-none">
        <h2 className="text-label-md">{t.signedInAs}</h2>
        <p className="text-body-md">{data.email ?? data.phone ?? "–"}</p>
        <p className="text-body-sm text-pp-ink-muted">{t.signInNote}</p>
      </Card>
    </main>
  );
}
