"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { formatNaira } from "@/lib/money";
import { useAccountList } from "@/lib/queries/accounts";
import { selectedChipClass } from "@/lib/theme/selected";
import { cn } from "@/lib/utils";
import { useApp } from "../../_components/app-provider";
import { dayKey } from "../../_lib/add/when";
import { loadOlderEntries } from "../../_lib/load-older";
import { useMyBusiness } from "../../_lib/use-my-business";
import { useCopy } from "../../_lib/use-t";
import { groupByDay } from "../../activity/_lib/filters";
import { NO_BUSINESS_FILTERS, filterBusiness } from "../_lib/activity";
import { KIND_OF_FILTER, profitByDay, shortDay, type ActivityFilter } from "../_lib/screens";
import { useBusinessEntries } from "../_lib/use-business-entries";
import { BusinessEntryLine, kindTitle } from "./business-entry-line";
import { FirstSaleCard } from "./home-parts";

/** Rows drawn at a time: a business can have thousands, and a cheap phone should not draw them all at once. */
const PAGE = 50;
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

/**
 * Business activity (B1-BusinessActivity), as the phone app draws it: everything the business logged, newest first, under a heading
 * per day with that day's profit ("+₦18,000 profit" in green, "Under by ₦3,500" in amber, worked out from all of the day's entries
 * whatever the filter). Filters: All · Sales · Costs · Money in · Money out. Works on the entries on the phone, so it works with no
 * signal. Business entries only. Tapping one opens the change sheet.
 */
export function BusinessActivity() {
  const b = useCopy(businessArea);
  const { copy, diary, openEntry, openBusinessAdd } = useApp();
  const router = useRouter();
  const my = useMyBusiness();
  const accounts = useAccountList();
  const { entries, ready, refresh } = useBusinessEntries();
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const [shownCount, setShownCount] = useState(PAGE);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [noMore, setNoMore] = useState(false);

  useEffect(() => {
    if (my.status === "off") router.replace("/app");
  }, [my.status, router]);

  const profits = useMemo(() => profitByDay(entries), [entries]);
  const matching = useMemo(() => filterBusiness(entries, { ...NO_BUSINESS_FILTERS, kind: KIND_OF_FILTER[filter] }, (e) => kindTitle(b, e)), [entries, filter, b]);
  const groups = useMemo(() => groupByDay(matching.slice(0, shownCount)), [matching, shownCount]);
  const today = dayKey(new Date());
  const channelName = (id: string | null) => (id ? (accounts.find((a) => a.id === id)?.name ?? null) : null);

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

  const filters: [ActivityFilter, string][] = [
    ["all", b.filterAll],
    ["sales", b.filterSales],
    ["costs", b.filterCosts],
    ["in", b.filterIn],
    ["out", b.filterOut],
  ];

  return (
    <main className="mx-auto max-w-reading space-y-3">
      <div>
        <h1 className="text-headline-md">{b.activityTitle}</h1>
        <p className="mt-0.5 text-body-sm text-pp-ink-muted">{my.status === "on" ? b.newestFirst(my.business.name) : b.activitySubtitle}</p>
      </div>
      <div role="group" aria-label={b.filterLabel} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {filters.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => {
              setFilter(key);
              setShownCount(PAGE);
            }}
            className={cn("h-10 shrink-0 rounded-full border px-4 text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", filter === key ? cn("border-transparent", selectedChipClass) : "border-pp-outline bg-pp-surface text-pp-ink hover:bg-pp-sunken")}
          >
            {label}
          </button>
        ))}
      </div>

      {my.status === "loading" || !ready ? (
        <div aria-busy="true" aria-label={b.loadingLabel} className="space-y-2">
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-40 rounded-pp-lg" />
        </div>
      ) : entries.length === 0 ? (
        <FirstSaleCard onAdd={() => openBusinessAdd()} b={b} />
      ) : matching.length === 0 ? (
        <Card className="rounded-pp-lg px-6 py-8 text-center shadow-none">
          <p className="text-body-md text-pp-ink-muted">{b.noMatch}</p>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-pp-lg shadow-none">
          {groups.map((g) => {
            const day = dayKey(new Date(g.rows[0]!.occurredAt)); // the group key is not zero-padded; the day key is
            const profit = profits.get(day) ?? 0;
            return (
              <section key={g.key} aria-label={g.label}>
                <h2 className="sticky top-14 z-10 flex h-10 items-center justify-between border-y border-pp-outline bg-pp-canvas px-4 text-label-md first:border-t-0 lg:top-0">
                  <span className="truncate text-pp-ink-muted">{day === today ? `${copy.dateToday}, ${shortDay(day)}` : shortDay(day)}</span>
                  <span className={cn("pp-num shrink-0", profit < 0 ? "text-pp-warning" : "text-pp-income")}>{profit < 0 ? b.underBy(formatNaira(-profit)) : b.dayProfit(formatNaira(profit))}</span>
                </h2>
                <ul className="divide-y">
                  {g.rows.map((e) => (
                    <BusinessEntryLine key={e.id} entry={e} b={b} when={time(e.occurredAt)} channel={channelName(e.accountId)} onOpen={openEntry} />
                  ))}
                </ul>
              </section>
            );
          })}
        </Card>
      )}

      {matching.length > shownCount ? (
        <Button type="button" variant="ghost" size="app" block onClick={() => setShownCount((n) => n + PAGE)}>
          {b.showMore}
        </Button>
      ) : (
        ready &&
        entries.length > 0 &&
        filter === "all" &&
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
