"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";
import { ModeSwitch } from "../../_components/mode-switch";
import { useApp } from "../../_components/app-provider";
import { useMyBusiness } from "../../_lib/use-my-business";
import { useCopy } from "../../_lib/use-t";
import { homeFigures } from "../_lib/business-home";
import { useBusinessEntries } from "../_lib/use-business-entries";
import { BusinessEntryLine } from "./business-entry-line";
import { CostBars } from "./cost-bars";
import { ProfitBars } from "./profit-bars";

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
const when = (iso: string) => (isToday(iso) ? time(iso) : new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" }));

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="min-w-0 space-y-1 rounded-pp-lg p-3 shadow-none">
      <p className="text-label-sm text-pp-ink-muted">{label}</p>
      <p className="pp-num truncate text-amount-md">{value}</p>
    </Card>
  );
}

/**
 * The Business home (docs/business_v1/SPEC_BUSINESS.md section 9): this month's profit, the figures behind it, where the money went,
 * the last 30 days, and the newest entries. Every number is worked out on the phone from the business entries it holds, with the same
 * maths as the API, so it works with no signal and counts an entry the moment it is logged. It never calls anything a balance.
 */
export function BusinessHome() {
  const b = useCopy(businessArea);
  const { copy } = useApp();
  const router = useRouter();
  const { openBusinessAdd, openEntry } = useApp();
  const my = useMyBusiness();
  const { entries, ready } = useBusinessEntries();

  // Nothing to show for someone with no business (or a server without Business mode): back to Home.
  useEffect(() => {
    if (my.status === "off") router.replace("/app");
  }, [my.status, router]);

  const openingCash = my.status === "on" ? my.business.openingCashKobo : null;
  const f = useMemo(() => (ready ? homeFigures(entries, openingCash) : null), [entries, ready, openingCash]);

  if (my.status === "loading" || my.status === "off" || (my.status === "on" && !f)) {
    return (
      <div aria-busy="true" aria-label={b.loadingLabel} className="space-y-4">
        <Skeleton className="h-10 w-64 max-w-full rounded-lg" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-40 rounded-pp-xl" />
        <Skeleton className="h-24 rounded-pp-lg" />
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
  const profit = f.month.netProfitKobo;

  return (
    <main className="mx-auto max-w-content space-y-5">
      <ModeSwitch current="business" />

      <header data-tour="biz-head" className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-headline-lg">{my.business.name}</h1>
          <p className="text-body-sm text-pp-ink-muted">{b.thisMonth} · {f.monthName}</p>
        </div>
        <Link href="/app/business/report" className={cn(buttonVariants({ variant: "outline" }), "h-12 shrink-0 rounded-lg px-4")}>
          {b.reportOpen}
        </Link>
      </header>

      {f.isEmpty ? (
        <section className="space-y-4 rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center">
          <p className="text-body-md text-pp-ink-muted">{b.emptyHome}</p>
          <Button size="app" type="button" onClick={openBusinessAdd} className="gap-2">
            <Plus aria-hidden strokeWidth={2} />
            {b.addToBusiness}
          </Button>
        </section>
      ) : (
        <>
          <Card data-tour="biz-profit" aria-labelledby="profit-title" role="region" className="space-y-1 rounded-pp-xl p-5 shadow-none">
            <h2 id="profit-title" className="text-overline uppercase text-pp-ink-muted">
              {b.netProfit}
            </h2>
            <p className={cn("pp-num text-amount-hero", profit >= 0 ? "text-pp-income" : "text-pp-error")}>{formatNaira(profit)}</p>
            {f.lossMonth && <p className="text-body-sm text-pp-ink-muted">{b.lossMonth}</p>}
          </Card>

          <div className="grid grid-cols-3 gap-3">
            <Stat label={b.cardSales} value={formatNaira(f.month.salesKobo)} />
            <Stat label={b.cardCosts} value={formatNaira(f.month.costOfGoodsKobo + f.month.operatingCostsKobo)} />
            <Stat label={b.cardMargin} value={f.month.marginPercent === null ? b.marginNone : `${f.month.marginPercent}%`} />
          </div>

          {f.allTime && (f.allTime.earnedBackKobo !== null || f.allTime.cashEstimateKobo !== 0) && (
            <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
              {f.allTime.earnedBackKobo !== null && (
                <dl className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <dt className="text-label-sm text-pp-ink-muted">{b.capitalIn}</dt>
                    <dd className="pp-num truncate text-amount-md">{formatNaira(f.allTime.capitalInKobo)}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-label-sm text-pp-ink-muted">{b.earnedBack}</dt>
                    <dd className="pp-num truncate text-amount-md">{formatNaira(f.allTime.earnedBackKobo)}</dd>
                  </div>
                </dl>
              )}
              <div>
                <p className="text-label-sm text-pp-ink-muted">{b.cashShould}</p>
                <p className="pp-num text-amount-md">{formatNaira(f.allTime.cashEstimateKobo)}</p>
                <p className="text-body-sm text-pp-ink-muted">{b.cashNote}</p>
              </div>
            </Card>
          )}

          <section aria-labelledby="costs-title" className="space-y-2">
            <h2 id="costs-title" className="text-title-md">
              {b.costsTitle}
            </h2>
            {f.month.costsByCategory.length === 0 ? (
              <p className="text-body-sm text-pp-ink-muted">{b.costsNone}</p>
            ) : (
              <CostBars costs={f.month.costsByCategory} b={b} />
            )}
          </section>

          <section aria-labelledby="chart-title" className="space-y-2">
            <h2 id="chart-title" className="text-title-md">
              {b.chartTitle}
            </h2>
            <Card className="rounded-pp-lg p-4 shadow-none">
              <ProfitBars days={f.thirtyDays} profitWord={b.chartProfit} lossWord={b.chartLoss} />
            </Card>
          </section>

          <section aria-labelledby="recent-title" className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h2 id="recent-title" className="text-title-md">
                {b.recentTitle}
              </h2>
              <Link href="/app/business/activity" className="flex min-h-touch items-center text-label-md text-pp-brand">
                {copy.seeAll}
              </Link>
            </div>
            <Card className="overflow-hidden rounded-pp-lg shadow-none">
              <ul className="divide-y">
                {f.recent.map((e) => (
                  <BusinessEntryLine key={e.id} entry={e} b={b} when={when(e.occurredAt)} onOpen={openEntry} />
                ))}
              </ul>
            </Card>
          </section>
        </>
      )}
    </main>
  );
}
