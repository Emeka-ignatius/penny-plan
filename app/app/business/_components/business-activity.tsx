"use client";

import { Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SegmentedControl } from "@/components/segmented-control";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { formatNaira } from "@/lib/money";
import { useApp } from "../../_components/app-provider";
import { ensureCovered } from "../../_lib/ensure-covered";
import { loadOlderEntries } from "../../_lib/load-older";
import { useMyBusiness } from "../../_lib/use-my-business";
import { useCopy } from "../../_lib/use-t";
import { groupByDay, periodStart, type Period } from "../../activity/_lib/filters";
import { NO_BUSINESS_FILTERS, filterBusiness, isFilteringBusiness, salesAndCosts, type BusinessFilters, type KindFilter } from "../_lib/activity";
import { useBusinessEntries } from "../_lib/use-business-entries";
import { BusinessEntryLine, kindTitle } from "./business-entry-line";

/** Rows drawn at a time: a business can have thousands, and a cheap phone should not draw them all at once. */
const PAGE = 50;
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

/**
 * Everything the business has logged, by day, with search and filters. Like the personal Activity, it works on the entries kept on the
 * phone, so it works with no signal. It lists business entries only.
 */
export function BusinessActivity() {
  const b = useCopy(businessArea);
  const { copy, diary, openEntry, openBusinessAdd } = useApp();
  const router = useRouter();
  const my = useMyBusiness();
  const { entries, ready, refresh } = useBusinessEntries();
  const [filters, setFilters] = useState<BusinessFilters>(NO_BUSINESS_FILTERS);
  const [shownCount, setShownCount] = useState(PAGE);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [noMore, setNoMore] = useState(false);
  const set = (patch: Partial<BusinessFilters>) => {
    setShownCount(PAGE);
    setFilters((f) => ({ ...f, ...patch }));
  };

  useEffect(() => {
    if (my.status === "off") router.replace("/app");
  }, [my.status, router]);

  // A period that reaches back further than this phone remembers (a new phone): fetch what is missing.
  useEffect(() => {
    const start = periodStart(filters.period);
    if (!start || diary.owner !== "ok" || !diary.online) return;
    let cancelled = false;
    void ensureCovered(diary.db, start, () => cancelled)
      .then(() => (cancelled ? undefined : refresh()))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [filters.period, diary.online, diary.owner, diary.db, refresh]);

  const matching = useMemo(() => filterBusiness(entries, filters, (e) => kindTitle(b, e)), [entries, filters, b]);
  const totals = useMemo(() => salesAndCosts(matching), [matching]);
  const groups = useMemo(() => groupByDay(matching.slice(0, shownCount)), [matching, shownCount]);

  async function loadOlder() {
    if (loadingOlder) return;
    setLoadingOlder(true);
    try {
      if ((await loadOlderEntries(diary.db, 100)) === 0) setNoMore(true);
      refresh();
    } catch {
      // no signal: the button stays, and trying again later is safe
    } finally {
      setLoadingOlder(false);
    }
  }

  if (my.status === "loading" || my.status === "off" || (my.status === "on" && !ready)) {
    return (
      <div aria-busy="true" aria-label={b.loadingLabel} className="space-y-4">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-32 rounded-pp-lg" />
        <Skeleton className="h-40 rounded-pp-lg" />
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

  return (
    <main className="space-y-4">
      <div>
        <h1 className="text-headline-lg">{b.activityTitle}</h1>
        <p className="text-body-md text-muted-foreground">{b.activitySubtitle}</p>
      </div>

      <Card className="space-y-4 rounded-pp-lg p-4 shadow-none">
        <div className="relative">
          <Label htmlFor="business-search" className="sr-only">
            {copy.searchLabel}
          </Label>
          <Search aria-hidden size={20} strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="business-search"
            type="search"
            enterKeyHint="search"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder={b.activitySearch}
            autoComplete="off"
            className="h-12 rounded-lg bg-muted/50 pl-11 pr-12 text-base [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.query && (
            <button type="button" aria-label={copy.clearSearch} onClick={() => set({ query: "" })} className="absolute right-1 top-1/2 flex h-touch w-touch -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <X aria-hidden size={20} strokeWidth={1.75} />
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SegmentedControl
            label={b.tabsLabel}
            value={filters.kind}
            onChange={(kind: KindFilter) => set({ kind })}
            options={[
              ["ALL", copy.typeAll],
              ["SALE", b.tabSale],
              ["COST", b.tabCost],
              ["CAPITAL_IN", b.tabCapital],
              ["OWNER_DRAW", b.tabTakenOut],
            ]}
          />
          <SegmentedControl
            label="Period"
            value={filters.period}
            onChange={(period: Period) => set({ period })}
            options={[
              ["ALL", copy.periodAll],
              ["TODAY", copy.periodToday],
              ["WEEK", copy.periodWeek],
              ["MONTH", copy.periodMonth],
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-3 text-body-sm">
          <p role="status" className="text-muted-foreground">
            {copy.showing(matching.length, entries.length)}
          </p>
          <p className="pp-num flex flex-wrap gap-x-4">
            <span>
              <span className="text-muted-foreground">{b.cardSales}</span> <span className="font-semibold text-pp-income">{formatNaira(totals.salesKobo)}</span>
            </span>
            <span>
              <span className="text-muted-foreground">{b.cardCosts}</span> <span className="font-semibold">{formatNaira(totals.costsKobo)}</span>
            </span>
          </p>
        </div>
      </Card>

      {entries.length === 0 ? (
        <section className="space-y-4 rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center">
          <p className="text-body-md text-pp-ink-muted">{b.emptyHome}</p>
          <Button size="app" type="button" onClick={openBusinessAdd} className="gap-2">
            <Plus aria-hidden strokeWidth={2} />
            {b.addToBusiness}
          </Button>
        </section>
      ) : matching.length === 0 ? (
        <div className="space-y-3 rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center">
          <p className="text-title-md">{copy.noMatchTitle}</p>
          <p className="text-body-md text-pp-ink-muted">{copy.noMatchBody}</p>
          {isFilteringBusiness(filters) && (
            <Button type="button" variant="tonal" size="app" onClick={() => set(NO_BUSINESS_FILTERS)}>
              {copy.clearFilters}
            </Button>
          )}
        </div>
      ) : (
        groups.map((g) => {
          const day = salesAndCosts(g.rows);
          return (
            <section key={g.key} aria-label={g.label} className="space-y-2">
              <h2 className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 rounded-lg bg-muted px-3 py-2 text-label-md">
                <span>{g.label}</span>
                <span className="pp-num font-normal text-muted-foreground">
                  {b.cardSales} {formatNaira(day.salesKobo)} · {b.cardCosts} {formatNaira(day.costsKobo)}
                </span>
              </h2>
              <Card className="overflow-hidden rounded-pp-lg shadow-none">
                <ul className="divide-y">
                  {g.rows.map((e) => (
                    <BusinessEntryLine key={e.id} entry={e} b={b} when={time(e.occurredAt)} onOpen={openEntry} />
                  ))}
                </ul>
              </Card>
            </section>
          );
        })
      )}

      {matching.length > shownCount ? (
        <Button type="button" variant="ghost" size="app" block onClick={() => setShownCount((n) => n + PAGE)}>
          {b.showMore}
        </Button>
      ) : (
        entries.length > 0 &&
        filters.period === "ALL" &&
        !filters.query.trim() &&
        (noMore ? (
          <p className="py-2 text-center text-body-sm text-pp-ink-muted">{copy.nothingOlder}</p>
        ) : (
          <Button type="button" variant="secondary" size="app" block loading={loadingOlder} onClick={() => void loadOlder()}>
            {copy.moreOlder}
          </Button>
        ))
      )}
    </main>
  );
}
