"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { useAccountList } from "@/lib/queries/accounts";
import { ModeSwitch } from "../../_components/mode-switch";
import { useApp } from "../../_components/app-provider";
import { useEffectiveUse } from "../../_lib/use-effective-use";
import { useMyBusiness } from "../../_lib/use-my-business";
import { useCopy } from "../../_lib/use-t";
import { homeFigures, type HomeRange } from "../_lib/business-home";
import { salesAndCosts } from "../_lib/activity";
import { keepOf100, paceTip } from "../_lib/screens";
import { useBusinessEntries } from "../_lib/use-business-entries";
import { BusinessBar, FirstSaleCard, MonthHero, ProfitHero, PutInCard, RangeChips, SoldCosts, TodaySection, WeekBars } from "./home-parts";
import { SellsAsk } from "./sells-ask";

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
const dateLine = (now: Date) => now.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" });

/**
 * The Business home, as the phone app and the designer's artboards draw it. Every number is worked out on the phone from the business
 * entries it holds, with the same maths as the API, so it works with no signal and counts an entry the moment it is logged. It never
 * calls anything a balance.
 *
 *  - Someone with both sides (B1-BusinessHome): Today · This week · Month, the profit hero with the "paid back" ring, Penny's box with
 *    the mic, profit this week, money put in with Penny's tip, then today's entries.
 *  - A business-only person (B2-BusinessOnlyHome): the date and the business's name, this month's profit with "Report" and "You keep
 *    ₦35 of every ₦100", Sold and Costs, Penny's box, today's entries.
 *
 * With nothing logged yet the screen keeps the same shape at ₦0, and the place of today's list says how to log the first sale.
 */
export function BusinessHome() {
  const b = useCopy(businessArea);
  const router = useRouter();
  const { openBusinessAdd, openEntry } = useApp();
  const my = useMyBusiness();
  const use = useEffectiveUse();
  const accounts = useAccountList();
  const { entries, ready } = useBusinessEntries();
  const [range, setRange] = useState<HomeRange>("today");
  const [now] = useState(() => new Date());

  // Nothing to show for someone with no business (or a server without Business mode): back to Home.
  useEffect(() => {
    if (my.status === "off") router.replace("/app");
  }, [my.status, router]);

  const openingCash = my.status === "on" ? my.business.openingCashKobo : null;
  const startedOn = my.status === "on" ? my.business.startedOn : "";
  const f = useMemo(() => (ready ? homeFigures(entries, openingCash, now) : null), [entries, ready, openingCash, now]);
  const tip = useMemo(() => (f?.allTime ? paceTip(f.allTime, startedOn, now) : null), [f, startedOn, now]);
  const channelName = (id: string | null) => (id ? (accounts.find((a) => a.id === id)?.name ?? null) : null);

  if (my.status === "loading" || my.status === "off" || (my.status === "on" && !f)) {
    return (
      <div aria-busy="true" aria-label={b.loadingLabel} className="mx-auto max-w-reading space-y-2">
        <Skeleton className="h-10 rounded-full" />
        <Skeleton className="h-28 rounded-pp-xl" />
        <Skeleton className="h-14 rounded-pp-lg" />
        <Skeleton className="h-28 rounded-pp-lg" />
        <Skeleton className="h-20 rounded-pp-lg" />
      </div>
    );
  }

  if (my.status === "paused") {
    return (
      <main className="mx-auto max-w-reading space-y-4 py-4">
        <h1 className="text-headline-lg">{b.pausedTitle}</h1>
        <p className="text-body-md text-muted-foreground">{b.turnedOffNote}</p>
        <Link href="/app/settings/business" className={buttonVariants({ size: "app" })}>
          {b.pausedAction}
        </Link>
      </main>
    );
  }

  if (!f || my.status !== "on") return null;
  const only = use === "business";
  const today = salesAndCosts(f.todayEntries);
  const bar = <BusinessBar onOpen={openBusinessAdd} b={b} />;
  const list = f.isEmpty ? (
    <FirstSaleCard onAdd={() => openBusinessAdd()} b={b} />
  ) : (
    <TodaySection entries={f.todayEntries} salesKobo={today.salesKobo} channelName={channelName} onOpen={openEntry} b={b} look={only ? "activity" : "home"} max={only ? 3 : 5} time={time} />
  );
  const ask = <SellsAsk />;

  if (only) {
    const month = f.ranges.month;
    return (
      <main className="mx-auto max-w-reading space-y-4">
        <header data-tour="biz-head">
          <p className="text-body-sm text-pp-ink-muted">{dateLine(now)}</p>
          <h1 className="mt-0.5 truncate text-headline-md">{my.business.name}</h1>
        </header>
        {ask}
        <MonthHero netProfitKobo={month.netProfitKobo} keep={keepOf100(month)} b={b} />
        <SoldCosts salesKobo={month.salesKobo} costsKobo={month.costOfGoodsKobo + month.operatingCostsKobo} b={b} />
        {bar}
        {list}
      </main>
    );
  }

  const showPutIn = f.allTime !== null && f.allTime.capitalInKobo > 0 && f.paidBackPercent !== null;
  const hero = range === "today" ? b.heroToday : range === "week" ? b.heroWeek : b.heroMonth(f.monthName);
  return (
    <main className="mx-auto max-w-reading space-y-2">
      <div data-tour="biz-head" className="pb-2">
        <ModeSwitch current="business" />
      </div>
      {ask}
      <RangeChips value={range} onChange={setRange} b={b} />
      <ProfitHero label={hero} netProfitKobo={f.ranges[range].netProfitKobo} salesKobo={f.ranges[range].salesKobo} paidBackPercent={f.paidBackPercent} b={b} />
      {bar}
      <WeekBars bars={f.week} totalKobo={f.ranges.week.netProfitKobo} b={b} />
      {showPutIn && f.allTime && <PutInCard earnedKobo={f.allTime.earnedBackKobo ?? 0} capitalKobo={f.allTime.capitalInKobo} percent={f.paidBackPercent ?? 0} tip={tip} b={b} />}
      <div className="pt-2">{list}</div>
    </main>
  );
}
