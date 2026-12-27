"use client";

import { BellRing, CircleUserRound, Compass, Fingerprint, Info, LogOut, MessageCircle, Shapes, ShieldCheck, Store, SunMoon, TabletSmartphone, Wallet } from "lucide-react";
import { useTheme } from "next-themes";
import { SegmentedControl } from "@/components/segmented-control";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { useAccounts } from "@/lib/queries/accounts";
import { useBusiness } from "@/lib/queries/business";
import { useMe } from "@/lib/queries/me";
import { useNotificationPrefs } from "@/lib/queries/notifications";
import { useWhatsAppLink } from "@/lib/queries/whatsapp";
import { cn } from "@/lib/utils";
import { useCopy } from "@/app/app/_lib/use-t";
import { passkeyArea } from "@/lib/i18n/areas/passkey";
import { tourArea } from "@/lib/i18n/areas/tour";
import { toast } from "sonner";
import { useRestartTours } from "../../_lib/use-restart-tours";
import { useApp } from "../../_components/app-provider";
import { initials } from "../_lib/settings";
import { ActionRow, LinkRow, Section, useSettingsCopy } from "./parts";

type Theme = "system" | "light" | "dark";

/**
 * Settings, as one list: who you are, your money, and the app. Each row says what it is set to now, so most of the time
 * you do not have to open it to know. Everything here is backed by something real; nothing is a switch that does nothing.
 */
export function SettingsHub() {
  const passkeyCopy = useCopy(passkeyArea);
  const tourCopy = useCopy(tourArea);
  const businessCopy = useCopy(businessArea);
  const { copy, name: savedName } = useApp();
  const t = useSettingsCopy();
  const me = useMe();
  const accounts = useAccounts();
  const prefs = useNotificationPrefs();
  const whatsapp = useWhatsAppLink();
  const business = useBusiness();
  const { theme, setTheme } = useTheme();
  const tours = useRestartTours();

  const name = me.data?.name ?? savedName;
  const contact = me.data?.email ?? me.data?.phone ?? null;
  const reminders = prefs.data ? { on: prefs.data.filter((p) => p.enabled).length, of: prefs.data.length } : null;

  return (
    <main className="space-y-5">
      <header>
        <h1 className="text-headline-lg">{t.title}</h1>
        <p className="text-body-md text-muted-foreground">{t.subtitle}</p>
      </header>

      {me.isPending && !name ? (
        <Skeleton aria-hidden className="h-20 rounded-pp-lg" />
      ) : (
        <Card className="flex items-center gap-4 rounded-pp-lg p-4 shadow-none">
          <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-pp-hero text-title-md text-pp-on-hero">
            {initials(name, me.data?.email ?? null)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-title-md">{name ?? contact ?? copy.hello(null)}</p>
            {contact && name && <p className="truncate text-body-sm text-pp-ink-muted">{contact}</p>}
          </div>
        </Card>
      )}

      <Section title={t.sectionYou} id="you">
        <LinkRow href="/app/settings/profile" icon={CircleUserRound} title={t.rowProfile} hint={name ?? undefined} />
        {/* hidden until the server has WhatsApp set up: a row that leads to "not switched on" helps no one */}
        {whatsapp.data?.available && <LinkRow href="/app/settings/whatsapp" icon={MessageCircle} title={t.rowWhatsApp} hint={t.rowWhatsAppHint(whatsapp.data.linked)} />}
        <LinkRow href="/app/settings/passkeys" icon={Fingerprint} title={passkeyCopy.rowTitle} hint={passkeyCopy.rowHint} />
        <LinkRow href="/app/settings/notifications" icon={BellRing} title={t.rowNotifications} hint={reminders ? t.rowNotificationsHint(reminders.on, reminders.of) : undefined} />
      </Section>

      <Section title={t.sectionMoney} id="money">
        <LinkRow href="/app/settings/channels" icon={Wallet} title={t.rowChannels} hint={accounts.data ? t.rowChannelsHint(accounts.data.length) : undefined} />
        <LinkRow href="/app/settings/categories" icon={Shapes} title={t.rowCategories} hint={t.rowCategoriesHint} />
        {/* only where the server has Business mode: a row that leads to "not available" helps no one */}
        {business.data?.available && <LinkRow href="/app/settings/business" icon={Store} title={businessCopy.rowTitle} hint={business.data.business ? (business.data.business.paused ? businessCopy.rowHintPaused : business.data.business.name) : businessCopy.rowHintOff} />}
      </Section>

      <Section title={t.sectionApp} id="app">
        <div className="space-y-2 px-4 py-3">
          <div className="flex items-center gap-3">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-pp-md bg-pp-sunken text-pp-ink-muted">
              <SunMoon size={22} strokeWidth={1.75} />
            </span>
            <h3 className="text-body-md font-semibold">{t.appearanceTitle}</h3>
          </div>
          <SegmentedControl label={t.appearanceTitle} value={(theme as Theme) ?? "system"} onChange={(v: Theme) => setTheme(v)} className="w-full [&>*]:flex-1" options={[["system", t.themeSystem], ["light", t.themeLight], ["dark", t.themeDark]]} />
        </div>
        <LinkRow href="/app/settings/phone" icon={TabletSmartphone} title={t.rowPhone} hint={t.rowPhoneHint} />
        <ActionRow
          icon={Compass}
          title={tourCopy.replayTitle}
          hint={tourCopy.replayHint}
          busy={tours.busy}
          onClick={() =>
            void tours.restart().then(
              () => toast(tourCopy.replayDone, { duration: 2500 }),
              () => toast(tourCopy.replayFailed),
            )
          }
        />
        <LinkRow href="/app/settings/privacy" icon={ShieldCheck} title={t.rowPrivacy} hint={t.rowPrivacyHint} />
      </Section>

      <Card className="flex gap-3 rounded-pp-lg p-4 shadow-none">
        <Info aria-hidden size={22} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pp-ink-muted" />
        <div className="space-y-1">
          <h2 className="text-body-md font-semibold">{t.rowAbout}</h2>
          <p className="text-body-sm text-pp-ink-muted">{t.aboutBody}</p>
        </div>
      </Card>

      <a href="/sign-out" className={cn(buttonVariants({ variant: "outline", size: "app", block: true }), "gap-2")}>
        <LogOut aria-hidden strokeWidth={1.75} />
        {t.signOut}
      </a>
    </main>
  );
}
