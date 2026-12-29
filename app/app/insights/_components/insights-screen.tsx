"use client";

import { Lightbulb, Share2, Sparkle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CategoryTile, colourVarFor } from "@/components/category-icons";
import { DayBars } from "@/components/day-bars";
import { SegmentedControl } from "@/components/segmented-control";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategoryEntries } from "@/lib/queries/entries";
import { useSummary, useWeeklyDigest } from "@/lib/queries/insights";
import { useBudgets } from "@/lib/queries/budgets";
import { useHabits } from "@/lib/queries/habits";
import { useSafeToSpend } from "@/lib/queries/budgets";
import { formatNaira } from "@/lib/money";
import { paceOf } from "@/app/app/_lib/home/pace";
import { useApp } from "../../_components/app-provider";
import { OwnMoneyLine } from "../../_components/own-money-line";
import { AskPenny } from "./ask-penny";
import { HabitsCard } from "./habits-card";
import { breakdown, busiestDay, changeFor, isFinished, leftOver, rangeLabel, sameWeekday, topShare, unitOf, type InsightsPeriod } from "../_lib/insights";
import { safeTodayKobo, wholeNaira } from "@/app/app/_lib/whole-naira";

const BEFORE: Record<"week" | "month", { was: string; before: string }> = {
  week: { was: "Last week", before: "the week before" },
  month: { was: "Last month", before: "the month before" },
};
const CHARGES = "cat_pos_bank_charges";
const localKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayName = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString("en-NG", { weekday: "long" });

/**
 * Where the money went, for this week, last week, this month or last month. The numbers come from the API (it works
 * out weeks and days in the person's own time zone), so this page needs a connection; Home and Activity do not.
 * Every chart has its words first, so it reads the same without the picture.
 */
export function InsightsScreen() {
  const { copy } = useApp();
  const [period, setPeriod] = useState<InsightsPeriod>("week");
  const summary = useSummary(period);
  const lastWeek = useSummary("last_week", { enabled: period === "week" });
  const digest = useWeeklyDigest();
  const safe = useSafeToSpend();
  const data = summary.data;
  const unit = unitOf(period);
  const finished = isFinished(period);

  const charges = useCategoryEntries(CHARGES, data?.start, data ? new Date(Date.parse(data.end) - 1).toISOString() : undefined);
  const chargeEntries = (charges.data?.items ?? []).filter((e) => e.type === "EXPENSE" && !e.deletedAt);
  const chargeTotal = chargeEntries.reduce((sum, e) => sum + e.amountKobo, 0);

  // Ahead of pace on the overall limit, for a period that is still running
  const habits = useHabits();
  const budgets = useBudgets();
  const overall = !finished ? budgets.data?.find((b) => b.categoryId === null && b.period === (unit === "week" ? "WEEK" : "MONTH")) : undefined;
  const pace = overall ? { state: paceOf({ amountKobo: overall.amountKobo, remainingKobo: overall.remainingKobo, periodStart: overall.periodStart, periodEnd: overall.periodEnd }), leftKobo: overall.remainingKobo, daysLeft: overall.daysLeft } : null;

  return (
    <main className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-headline-lg">{copy.navInsights}</h1>
          <p className="text-body-md text-muted-foreground">{copy.insightsSubtitle}</p>
        </div>
        {period === "week" && digest.data && <ShareWeek headline={digest.data.recap.headline} topCategory={digest.data.recap.topCategory} />}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SegmentedControl label="Period" value={period} onChange={setPeriod} options={[["week", copy.periodWeek], ["last_week", copy.periodLastWeek], ["month", copy.periodMonth], ["last_month", copy.periodLastMonth]]} />
        {data && <p className="text-body-sm text-muted-foreground">{rangeLabel(data.start, data.end)}</p>}
      </div>

      {summary.isPending && (
        <div aria-busy="true" className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-pp-lg" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-pp-lg" />
        </div>
      )}

      {summary.isError && (
        <Card className="space-y-1 rounded-pp-lg p-6 shadow-none">
          <p className="text-title-md">{copy.insightsOfflineTitle}</p>
          <p className="text-body-md text-muted-foreground">{copy.insightsOfflineBody}</p>
        </Card>
      )}

      {data && data.totals.entryCount === 0 && (
        <Card className="space-y-1 rounded-pp-lg border-dashed p-6 text-center shadow-none">
          <p className="text-title-md">{copy.insightsNoneTitle}</p>
          <p className="text-body-md text-muted-foreground">
            {copy.insightsNoneBody}
            <OwnMoneyLine />
          </p>
        </Card>
      )}

      {data && data.totals.entryCount > 0 && (
        <>
          <section aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label={copy.insightsSpentTitle[period]} value={formatNaira(data.totals.expenseKobo)} hint={!finished && data.previous.expenseKobo > 0 ? copy.insightsBeforeWas(BEFORE[unit].was, formatNaira(data.previous.expenseKobo)) : undefined} />
            <Kpi label={copy.received} value={data.totals.incomeKobo > 0 ? `+${formatNaira(data.totals.incomeKobo)}` : formatNaira(0)} tone="income" hint={`${data.totals.entryCount} ${copy.entriesLabel.toLowerCase()}`} />
            {(() => {
              const left = leftOver(data.totals.incomeKobo, data.totals.expenseKobo);
              return <Kpi label={copy.kpiLeft} value={formatNaira(Math.max(0, left.kobo))} hint={left.kobo < 0 ? copy.kpiLeftOver : left.percent !== null ? copy.kpiLeftHint(left.percent) : undefined} />;
            })()}
            {!finished && safe.data && safe.data.leftTodayKobo !== null ? (
              <Kpi label={copy.safeTitle} value={formatNaira(safeTodayKobo(safe.data.leftTodayKobo) ?? 0)} hint={safe.data.dailyAllowanceKobo !== null ? copy.kpiSafeHint(safe.data.daysLeft, formatNaira(wholeNaira(safe.data.dailyAllowanceKobo))) : undefined} accent />
            ) : (
              <Kpi label={copy.daysLoggedLabel} value={`${data.daysLogged} / ${data.dailySpend.length}`} hint={copy.daysLoggedLine(data.daysLogged, data.dailySpend.length)} />
            )}
          </section>

          <Card className="space-y-1 rounded-pp-lg p-4 shadow-none">
            <h2 className="flex items-center gap-2 text-overline uppercase text-muted-foreground">
              <Sparkle aria-hidden size={16} strokeWidth={1.75} className="text-primary" fill="currentColor" fillOpacity={0.2} />
              {copy.pacingTitle}
            </h2>
            {(() => {
              const share = topShare(data.topCategories);
              const change = changeFor(period, data.expenseChangePercent);
              const b = BEFORE[unit];
              const lines = [
                share ? copy.pacingLine(formatNaira(data.totals.expenseKobo), data.totals.entryCount, copy.andJoin(share.names), share.percent) : copy.spentOnlyLine(formatNaira(data.totals.expenseKobo), data.totals.entryCount),
                change.kind === "less" ? copy.insightsLess(change.percent, b.before) : change.kind === "more" ? copy.insightsMore(change.percent, b.before) : change.kind === "same" ? copy.insightsSame(b.before) : "",
              ].filter(Boolean);
              return lines.map((line) => (
                <p key={line} className="text-body-lg">
                  {line}
                </p>
              ));
            })()}
          </Card>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
            <Card className="rounded-pp-lg p-4 shadow-none">
              <h2 className="text-overline uppercase text-muted-foreground">{copy.byDayTitle}</h2>
              <p className="mt-1 text-body-md">
                {(() => {
                  const same = period === "week" && lastWeek.data ? sameWeekday(data.dailySpend, lastWeek.data.dailySpend, localKey(new Date())) : null;
                  if (same) return copy.sameDayLine(formatNaira(same.thisKobo), dayName(same.date), formatNaira(same.lastKobo));
                  const best = busiestDay(data.dailySpend);
                  return best ? copy.busiestDay(dayName(best.date), formatNaira(best.expenseKobo)) : copy.insightsNoneTitle;
                })()}
              </p>
              {period === "week" && lastWeek.data && (
                <p className="mt-2 flex items-center gap-4 text-label-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden className="size-2.5 rounded-sm" style={{ background: "color-mix(in srgb, var(--pp-navy) 55%, transparent)" }} />
                    {copy.periodWeek}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden className="size-2.5 rounded-sm" style={{ background: "color-mix(in srgb, var(--pp-navy) 14%, transparent)" }} />
                    {copy.periodLastWeek}
                  </span>
                </p>
              )}
              <div className="mt-4">
                <DayBars days={data.dailySpend} labels={unit === "month" ? "dayOfMonth" : "weekday"} compare={period === "week" ? lastWeek.data?.dailySpend : undefined} />
              </div>
            </Card>

            <div className="space-y-5">
              <AskPenny />
              <CategoryBreakdown topCategories={data.topCategories} totalKobo={data.totals.expenseKobo} />
              {period === "week" && digest.data && <NoteCard digest={digest.data} />}
              <HabitsCard period={period} chargesTotalKobo={chargeTotal} chargesCount={chargeEntries.length} logging={period === "week" && habits.data ? { logged: habits.data.thisWeek.daysLogged, target: habits.data.thisWeek.target } : null} pace={pace} />
            </div>
          </div>
        </>
      )}
    </main>
  );
}

function Kpi({ label, value, hint, tone, accent }: { label: string; value: string; hint?: string; tone?: "income"; accent?: boolean }) {
  return (
    <Card className={`rounded-pp-lg p-4 shadow-none ${accent ? "border-primary/40" : ""}`}>
      <p className="text-label-sm text-muted-foreground">{label}</p>
      <p className={`pp-num mt-1 text-headline-md ${tone === "income" ? "text-pp-income" : ""}`}>{value}</p>
      {hint && <p className="mt-1 text-body-sm text-muted-foreground">{hint}</p>}
    </Card>
  );
}

/** Opens the phone's share sheet with one plain line (no amounts). Where sharing is unavailable, it copies the line. */
function ShareWeek({ headline, topCategory }: { headline: string; topCategory: string | null }) {
  const { copy } = useApp();
  async function share() {
    const text = copy.shareText(headline, topCategory);
    try {
      if (navigator.share) {
        await navigator.share({ title: copy.shareTitle, text });
      } else {
        await navigator.clipboard.writeText(text);
        toast(copy.shareCopied);
      }
    } catch (error) {
      // The person closed the share sheet: nothing to say. Anything else falls back to copying.
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(text);
        toast(copy.shareCopied);
      } catch {
        // clipboard blocked as well: stay quiet rather than show a scary message for an optional extra
      }
    }
  }
  return (
    <Button type="button" variant="outline" className="h-11 gap-2" onClick={() => void share()}>
      <Share2 aria-hidden strokeWidth={1.75} />
      {copy.shareLabel}
    </Button>
  );
}

function CategoryBreakdown({ topCategories, totalKobo }: { topCategories: Parameters<typeof breakdown>[0]; totalKobo: number }) {
  const { copy } = useApp();
  const parts = breakdown(topCategories, totalKobo);
  if (parts.length === 0) return null;
  const lead = parts.find((p) => !p.isRest);
  return (
    <Card className="rounded-pp-lg p-4 shadow-none">
      <h2 className="text-overline uppercase text-muted-foreground">{copy.byCategoryTitle}</h2>
      {lead && <p className="mt-1 text-body-md">{copy.insightsTop(lead.name, Math.round(lead.percent))}</p>}

      <div aria-hidden className="mt-4 flex h-3 overflow-hidden rounded-full bg-muted">
        {parts.map((p) => (
          <span key={p.id} style={{ width: `${p.percent}%`, background: p.isRest ? "var(--pp-outline-strong)" : colourVarFor(p.categoryId, "EXPENSE") }} />
        ))}
      </div>

      <ul className="mt-4 divide-y">
        {parts.map((p) => (
          <li key={p.id} className="flex min-h-14 items-center gap-3 py-2">
            {p.isRest ? <span aria-hidden className="size-10 shrink-0 rounded-pp-md bg-muted" /> : <CategoryTile categoryId={p.categoryId} type="EXPENSE" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-md font-semibold">{p.isRest ? copy.everythingElse : p.name}</span>
              <span className="text-body-sm text-muted-foreground">{Math.round(p.percent)}%</span>
            </span>
            <span className="pp-num shrink-0 text-amount-md">{formatNaira(p.spentKobo)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function NoteCard({ digest }: { digest: NonNullable<ReturnType<typeof useWeeklyDigest>["data"]> }) {
  const { copy } = useApp();
  return (
    <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
      <h2 className="text-overline uppercase text-muted-foreground">{copy.noteTitle}</h2>
      {digest.summary && <p className="text-body-md">{digest.summary}</p>}
      {digest.pattern.text && <p className="text-body-md">{digest.pattern.text}</p>}
      {digest.tip.text && (
        <div className="flex gap-3 rounded-pp-md bg-pp-brand-container p-3 text-pp-on-brand-container">
          <Lightbulb aria-hidden size={22} strokeWidth={1.75} className="mt-0.5 shrink-0" />
          <p className="text-body-md">{digest.tip.text}</p>
        </div>
      )}
    </Card>
  );
}
