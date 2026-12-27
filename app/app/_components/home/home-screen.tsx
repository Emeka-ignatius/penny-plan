"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { EntryCard, EntryRow } from "@/app/app/_components/entry-row";
import { useApp } from "@/app/app/_components/app-provider";
import { ModeSwitch } from "@/app/app/_components/mode-switch";
import { useCategories } from "@/lib/queries/categories";
import { formatNaira } from "@/lib/money";
import { CardGuard } from "./card-guard";
import { StreakCard, TipCard, WrapCard } from "./home-cards";
import { PennyBar } from "./penny-bar";
import { NeedsALook } from "./needs-a-look";
import { QuickLogs } from "./quick-logs";
import { SafeToSpendCard } from "./safe-to-spend-card";
import { SpendingPaceCard } from "./spending-pace-card";

// Loaded on its own so the sign-in library stays out of Home's first load.
const WhatsAppHint = dynamic(() => import("./whatsapp-hint").then((m) => m.WhatsAppHint), { ssr: false });
const HomePrompts = dynamic(() => import("./home-prompts").then((m) => m.HomePrompts), { ssr: false });
// One line about debts, only when something is still to clear: its own chunk, so Home's first load does not carry it.
// The "Help shape PennyPlan" card: its own chunk, only once someone has used the app a little.
const SurveyCard = dynamic(() => import("./survey-card").then((m) => m.SurveyCard), { ssr: false });
const DebtsHomeRow = dynamic(() => import("./debts-row"), { ssr: false });
// The one-time "Clear my debts is new" pop-up: its own chunk, fetched only after Home has drawn.
const DebtsAnnouncement = dynamic(() => import("../announce/debts-announcement"), { ssr: false });
// The one-time "Business mode is new" pop-up: its own chunk too. It waits for the debts one, so the two never share a visit.
const BusinessAnnouncement = dynamic(() => import("../announce/business-announcement"), { ssr: false });

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

export function HomeScreen() {
  const { copy, name, diary, openEntry } = useApp();
  const { nameOf } = useCategories();
  const today = diary.entries.filter((e) => isToday(e.occurredAt));
  const spentToday = today.filter((e) => e.type === "EXPENSE").reduce((sum, e) => sum + e.amountKobo, 0);

  return (
    <main className="mx-auto max-w-content space-y-5">
      <ModeSwitch current="personal" />
      <h1 className="text-headline-lg">{copy.hello(name)}</h1>

      {/* Wide screens: the Penny Bar is pinned across the top. On a phone it sits under the hero card, in thumb reach. */}
      <div className="hidden lg:block" data-tour="penny-bar">
        <PennyBar />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
        <div className="space-y-5">
          <div data-tour="safe-to-spend">
            <SafeToSpendCard />
          </div>
          <CardGuard name="debts">
            <DebtsHomeRow />
          </CardGuard>
          <CardGuard name="prompts">
            <HomePrompts />
          </CardGuard>
          <div className="lg:hidden" data-tour="penny-bar">
            <PennyBar />
          </div>
          <QuickLogs />
          <NeedsALook />
          <CardGuard name="survey">
            <SurveyCard />
          </CardGuard>

          <section aria-labelledby="today-title" className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h2 id="today-title" className="text-title-md">
                {copy.dayTotal(copy.dateToday, formatNaira(spentToday))}
              </h2>
              <Link href="/app/activity" className="flex min-h-touch items-center text-label-md text-pp-brand">
                {copy.seeAll}
              </Link>
            </div>
            {today.length === 0 ? (
              <p className="rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center text-body-md text-pp-ink-muted">
                {copy.emptyList}
                <WhatsAppHint />
              </p>
            ) : (
              <EntryCard>
                {today.slice(0, 6).map((e) => (
                  <EntryRow key={e.id} entry={e} categoryName={nameOf(e.categoryId)} onOpen={openEntry} />
                ))}
              </EntryCard>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <CardGuard name="wrap">
            <WrapCard />
          </CardGuard>
          <CardGuard name="streak">
            <StreakCard />
          </CardGuard>
          <CardGuard name="spending pace">
            <SpendingPaceCard />
          </CardGuard>
          <CardGuard name="tip">
            <TipCard />
          </CardGuard>
        </div>
      </div>

      <p className="pb-2 text-center text-body-sm text-pp-ink-subtle">{copy.trustLine}</p>
      <DebtsAnnouncement />
      <BusinessAnnouncement />
    </main>
  );
}
