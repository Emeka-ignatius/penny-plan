"use client";

import dynamic from "next/dynamic";
import { FileDown, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CategoryTile } from "@/components/category-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedControl } from "@/components/segmented-control";
import { useCategories } from "@/lib/queries/categories";
import { listEntries } from "@/lib/queries/entries";
import { statementArea } from "@/lib/i18n/areas/statement";
import { formatNaira } from "@/lib/money";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { mergeServerEntries } from "@/lib/offline-sync/hydrate";
import { isDrawTwin } from "@/lib/business/business-fields";
import { recentEntries } from "@/lib/offline-sync/outbox";
import { cn } from "@/lib/utils";
import { ensureCovered } from "../../_lib/ensure-covered";
import { useCopy } from "../../_lib/use-t";
import { useRemoveEntry } from "../../_components/entries/use-remove-entry";
import { EntryCard, EntryRow } from "../../_components/entry-row";
import { useApp } from "../../_components/app-provider";
import {
  NO_FILTERS,
  applyFilters,
  categoriesUsed,
  filtersFromParams,
  groupByDay,
  isFiltering,
  periodStart,
  summarise,
  type Filters,
  type Period,
  type TypeFilter,
} from "../_lib/filters";

// Loaded on its own: only people with nothing logged yet ever see it.
const WhatsAppHint = dynamic(() => import("@/app/app/_components/home/whatsapp-hint").then((m) => m.WhatsAppHint), { ssr: false });

// Loaded when first opened: most visits never ask for one.
const StatementSheet = dynamic(() => import("./statement-sheet"), { ssr: false });

const PAGE = 100;
const hideScrollbar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/**
 * Everything logged, with the tools to find things: search, period, type and category. All of it works on the entries
 * kept on this phone, so it works offline; with a connection it also asks the server, so older entries turn up too.
 */
export function ActivityScreen() {
  const { copy, diary, openEntry } = useApp();
  const statement = useCopy(statementArea);
  const router = useRouter();
  const pathname = usePathname();
  const { nameOf } = useCategories();
  const removeWithUndo = useRemoveEntry();
  const [all, setAll] = useState<LocalEntry[]>([]);
  const params = useSearchParams();
  // A link from Insights ("See these entries") arrives with the filters in the address.
  const [filters, setFilters] = useState<Filters>(() =>
    filtersFromParams(params),
  );
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [noMore, setNoMore] = useState(false);
  const [searching, setSearching] = useState(false);
  // The sheet lives in the address, so the phone's Back button closes it.
  const statementOpen = params.get("statement") === "1";
  const openedHere = useRef(false);
  const openStatement = () => {
    openedHere.current = true;
    router.push(`${pathname}?statement=1`, { scroll: false });
  };
  const closeStatement = () => (openedHere.current ? router.back() : router.replace(pathname, { scroll: false }));
  const [statementSeen, setStatementSeen] = useState(statementOpen);
  useEffect(() => {
    if (statementOpen) setStatementSeen(true);
  }, [statementOpen]);

  const reload = useCallback(
    async () => setAll(await recentEntries(diary.db, 1000, "personal")),
    [diary.db],
  );
  const set = (patch: Partial<Filters>) =>
    setFilters((f) => ({ ...f, ...patch }));

  // Re-read when the diary changes (a save, a sync, an edit from another phone).
  useEffect(() => {
    if (diary.owner === "ok") void reload();
  }, [diary.owner, diary.entries, diary.counts, reload]);

  // A period that reaches back further than this phone remembers (a new phone): fetch what is missing.
  useEffect(() => {
    const start = periodStart(filters.period);
    if (!start || diary.owner !== "ok" || !diary.online) return;
    let cancelled = false;
    void ensureCovered(diary.db, start, () => cancelled)
      .then(() => (cancelled ? undefined : reload()))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [filters.period, diary.online, diary.owner, diary.db, reload]);

  // Searching also asks the server (note and person), so entries not on this phone are found.
  useEffect(() => {
    const q = filters.query.trim();
    if (q.length < 2 || !diary.online || diary.owner !== "ok") return;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const result = await listEntries({ q, limit: PAGE });
        await mergeServerEntries(diary.db, result.items);
        await reload();
      } catch {
        // no signal: the phone's own entries are still searched
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [filters.query, diary.online, diary.owner, diary.db, reload]);

  const shown = useMemo(
    () => applyFilters(all, filters, nameOf),
    [all, filters, nameOf],
  );
  const totals = useMemo(() => summarise(shown), [shown]);
  const groups = useMemo(() => groupByDay(shown), [shown]);
  const used = useMemo(() => categoriesUsed(all), [all]);

  async function loadOlder() {
    if (loadingOlder) return;
    setLoadingOlder(true);
    try {
      // Carry on from the oldest entry of ANY kind on this phone: the server's page holds business entries too, and counting from the oldest
      // personal one would see a page of business entries this phone already holds as "nothing more".
      const oldest = (await recentEntries(diary.db, 1000, "all")).at(-1);
      if (!oldest) return;
      const page = await listEntries({ limit: PAGE, to: oldest.occurredAt });
      if ((await mergeServerEntries(diary.db, page.items)) === 0)
        setNoMore(true);
      await reload();
    } catch {
      // no signal: the button stays, and trying again later is safe
    } finally {
      setLoadingOlder(false);
    }
  }

  return (
    <main className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-headline-lg">{copy.navActivity}</h1>
          <p className="text-body-md text-muted-foreground">
            {copy.activitySubtitle}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          data-tour="activity-export"
          className="h-11 shrink-0 gap-2"
          onClick={openStatement}>
          <FileDown aria-hidden strokeWidth={1.75} />
          {statement.open}
        </Button>
      </div>

      <Card data-tour="activity-filters" className="space-y-4 rounded-pp-lg p-4 shadow-none">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Label htmlFor="activity-search" className="sr-only">
              {copy.searchLabel}
            </Label>
            <Search
              aria-hidden
              size={20}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="activity-search"
              type="search"
              enterKeyHint="search"
              value={filters.query}
              onChange={(e) => set({ query: e.target.value })}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              className="h-12 rounded-lg bg-muted/50 pl-11 pr-12 text-base [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.query && (
              <button
                type="button"
                aria-label={copy.clearSearch}
                onClick={() => set({ query: "" })}
                className="absolute right-1 top-1/2 flex h-touch w-touch -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <X aria-hidden size={20} strokeWidth={1.75} />
              </button>
            )}
          </div>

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

          <SegmentedControl
            label="Type"
            value={filters.type}
            onChange={(type: TypeFilter) => set({ type })}
            options={[
              ["ALL", copy.typeAll],
              ["EXPENSE", copy.spent],
              ["INCOME", copy.received],
            ]}
          />
        </div>

        {used.length > 0 && (
          <div
            role="group"
            aria-label={copy.categoryLabel}
            className={cn(
              "flex gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible",
              hideScrollbar,
            )}>
            <Button
              type="button"
              variant="ghost"
              aria-pressed={filters.categoryId === null}
              onClick={() => set({ categoryId: null })}
              className={cn(
                "h-9 shrink-0 rounded-full bg-muted px-3 text-label-md",
                filters.categoryId === null &&
                  "bg-secondary text-secondary-foreground hover:bg-secondary",
              )}>
              {copy.categoryAll}
            </Button>
            {used.map((c) => {
              const active = filters.categoryId === c.id;
              const type =
                all.find((e) => e.categoryId === c.id)?.type ?? "EXPENSE";
              return (
                <Button
                  key={c.id}
                  type="button"
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => set({ categoryId: active ? null : c.id })}
                  className={cn(
                    "h-9 shrink-0 gap-2 rounded-full bg-muted py-0 pl-1.5 pr-3 text-label-md",
                    active &&
                      "bg-secondary text-secondary-foreground hover:bg-secondary",
                  )}>
                  <CategoryTile categoryId={c.id} type={type} size={24} />
                  {nameOf(c.id) ?? "Other"}
                </Button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-3 text-body-sm">
          <p role="status" className="text-muted-foreground">
            {searching
              ? copy.searchingOlder
              : copy.showing(shown.length, all.length)}
          </p>
          <p className="pp-num flex flex-wrap gap-x-4">
            <span>
              <span className="text-muted-foreground">{copy.spent}</span>{" "}
              <span className="font-semibold">
                {formatNaira(totals.spentKobo)}
              </span>
            </span>
            <span>
              <span className="text-muted-foreground">{copy.received}</span>{" "}
              <span className="font-semibold text-pp-income">
                {totals.receivedKobo > 0
                  ? `+${formatNaira(totals.receivedKobo)}`
                  : formatNaira(0)}
              </span>
            </span>
          </p>
        </div>
      </Card>

      {all.length === 0 ? (
        <p className="rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center text-body-md text-pp-ink-muted">
          {copy.emptyList}
          <WhatsAppHint />
        </p>
      ) : shown.length === 0 ? (
        <div className="space-y-3 rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center">
          <p className="text-title-md">{copy.noMatchTitle}</p>
          <p className="text-body-md text-pp-ink-muted">{copy.noMatchBody}</p>
          {isFiltering(filters) && (
            <Button
              type="button"
              variant="tonal"
              size="app"
              onClick={() => setFilters(NO_FILTERS)}>
              {copy.clearFilters}
            </Button>
          )}
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.key} aria-label={g.label} className="space-y-2">
            <div className="sticky top-14 z-10 bg-pp-canvas py-1 lg:top-0">
              <h2 className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 rounded-lg bg-muted px-3 py-2 text-label-md">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2 rounded-full bg-primary"
                  />
                  {g.label}
                  <span className="font-normal text-muted-foreground">
                    · {copy.entryCount(g.count)}
                  </span>
                </span>
                <span className="pp-num font-normal text-muted-foreground">
                  {copy.daySpent(formatNaira(g.spentKobo))}
                  {g.receivedKobo > 0 && (
                    <span className="font-semibold text-pp-income">
                      {" "}
                      · {copy.dayIn(formatNaira(g.receivedKobo))}
                    </span>
                  )}
                </span>
              </h2>
            </div>
            <EntryCard>
              {g.rows.map((e) => (
                <EntryRow
                  key={e.id}
                  entry={e}
                  categoryName={nameOf(e.categoryId)}
                  onOpen={openEntry}
                  // the personal side of a business withdrawal follows the withdrawal: it opens (read-only) but has no delete
                  onDelete={isDrawTwin(e) ? undefined : (id) => void removeWithUndo(id)}
                />
              ))}
            </EntryCard>
          </section>
        ))
      )}

      {all.length > 0 &&
        filters.period === "ALL" &&
        !filters.query.trim() &&
        (noMore ? (
          <p className="py-2 text-center text-body-sm text-pp-ink-muted">
            {copy.nothingOlder}
          </p>
        ) : (
          <Button
            type="button"
            variant="secondary"
            size="app"
            block
            loading={loadingOlder}
            onClick={() => void loadOlder()}>
            {copy.moreOlder}
          </Button>
        ))}

      {statementSeen && <StatementSheet open={statementOpen} onClose={closeStatement} />}
    </main>
  );
}
