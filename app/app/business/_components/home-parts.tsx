"use client";

import { ChevronRight, Mic, Plus, Sparkle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { businessCopy } from "@/lib/messages/business-copy";
import type { LocalEntry } from "@/lib/offline-sync/db";
import { formatNaira } from "@/lib/money";
import { selectedChipClass } from "@/lib/theme/selected";
import { cn } from "@/lib/utils";
import type { HomeRange, WeekBar } from "../_lib/business-home";
import type { PaceTip } from "../_lib/screens";
import { BusinessEntryLine } from "./business-entry-line";

/**
 * The pieces of the Business home (B1-BusinessHome, B2-BusinessOnlyHome), as the phone app draws them. Losses are never red: a day or
 * period under shows amber words, "Under by ₦3,500". Money in from a sale is green with "+", the rest ink.
 */
type Words = typeof businessCopy;

/** "₦18,000", or "Under by ₦3,500" in calm words when costs were higher. */
export const profitWords = (b: Words, netProfitKobo: number): string => (netProfitKobo < 0 ? b.underBy(formatNaira(-netProfitKobo)) : formatNaira(netProfitKobo));

/** Today · This week · Month: which period the hero shows. */
export function RangeChips({ value, onChange, b }: { value: HomeRange; onChange: (r: HomeRange) => void; b: Words }) {
  const options: [HomeRange, string][] = [
    ["today", b.rangeToday],
    ["week", b.rangeWeek],
    ["month", b.rangeMonth],
  ];
  return (
    <div role="group" aria-label={b.rangeLabel} className="grid grid-cols-3 gap-2">
      {options.map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={cn("h-10 rounded-full border text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", value === key ? cn("border-transparent", selectedChipClass) : "border-pp-outline bg-pp-surface text-pp-ink hover:bg-pp-sunken")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** The "paid back" ring: a 60 px circle, peach on a faint track, the percent inside. */
function PaidBackRing({ percent, label }: { percent: number; label: string }) {
  const r = 26;
  const length = 2 * Math.PI * r;
  const done = (Math.max(0, Math.min(100, percent)) / 100) * length;
  return (
    <span role="img" aria-label={label} className="relative grid size-[60px] shrink-0 place-items-center">
      <svg aria-hidden width={60} height={60} viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx={32} cy={32} r={r} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={5} className="text-pp-on-hero" />
        {done > 0 && <circle cx={32} cy={32} r={r} fill="none" strokeWidth={5} strokeLinecap="round" strokeDasharray={`${done} ${length}`} className="stroke-pp-brand-on-dark" />}
      </svg>
      <span className="pp-num text-label-md font-bold text-pp-on-hero">{percent}%</span>
    </span>
  );
}

/** The navy hero (B1-BusinessHome): the period's profit, "from ₦45,000 sold", and the ring of how much put in has come back. Opens Activity. */
export function ProfitHero({ label, netProfitKobo, salesKobo, paidBackPercent, b }: { label: string; netProfitKobo: number; salesKobo: number; paidBackPercent: number | null; b: Words }) {
  const words = profitWords(b, netProfitKobo);
  return (
    <Link href="/app/business/activity" data-tour="biz-profit" aria-label={`${label}: ${words}. ${b.soldFrom(formatNaira(salesKobo))}`} className="block rounded-pp-xl bg-pp-hero px-[18px] py-3.5 text-pp-on-hero transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand dark:border dark:border-pp-outline">
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0 flex-1">
          <span className="block text-overline uppercase">{label}</span>
          <span className={cn("pp-num mt-1.5 block truncate", netProfitKobo < 0 ? "text-headline-md" : "text-amount-hero")}>{words}</span>
          <span className="pp-num mt-2 block text-body-sm text-pp-brand-on-dark">{b.soldFrom(formatNaira(salesKobo))}</span>
        </span>
        {paidBackPercent !== null && (
          <span className="flex w-[72px] flex-col items-center">
            <PaidBackRing percent={paidBackPercent} label={b.paidBack(paidBackPercent)} />
            <span aria-hidden className="mt-0.5 text-center text-label-sm font-normal">
              {b.paidBackLabel}
            </span>
          </span>
        )}
      </span>
    </Link>
  );
}

/** The business-only hero (B2-BusinessOnlyHome): this month's profit, the Report pill, and "You keep ₦35 of every ₦100 you sell". */
export function MonthHero({ netProfitKobo, keep, b }: { netProfitKobo: number; keep: number | null; b: Words }) {
  return (
    <Link href="/app/business/report" data-tour="biz-profit" aria-label={`${b.heroThisMonth}: ${profitWords(b, netProfitKobo)}`} className="block rounded-pp-xl bg-pp-hero p-5 text-pp-on-hero transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand dark:border dark:border-pp-outline">
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0 flex-1">
          <span className="block text-overline uppercase">{b.heroThisMonth}</span>
          <span className={cn("pp-num mt-2 block truncate", netProfitKobo < 0 ? "text-headline-md" : "text-amount-hero")}>{profitWords(b, netProfitKobo)}</span>
        </span>
        <span aria-hidden className="flex h-8 shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 text-label-md">
          {b.navReport}
          <ChevronRight size={16} strokeWidth={1.75} />
        </span>
      </span>
      {keep !== null ? (
        <span className="pp-num mt-2.5 block text-body-sm text-pp-brand-on-dark">{b.keepOf100(formatNaira(keep * 100))}</span>
      ) : netProfitKobo < 0 ? (
        <span className="mt-2.5 block text-body-sm text-pp-brand-on-dark">{b.lossMonth}</span>
      ) : null}
    </Link>
  );
}

/** Sold and Costs side by side (B2-BusinessOnlyHome). */
export function SoldCosts({ salesKobo, costsKobo, b }: { salesKobo: number; costsKobo: number; b: Words }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        [b.sold, salesKobo],
        [b.cardCosts, costsKobo],
      ].map(([label, kobo]) => (
        <Card key={String(label)} className="rounded-pp-lg px-3.5 py-3 shadow-none">
          <p className="text-body-sm text-pp-ink-muted">{label}</p>
          <p className="pp-num mt-0.5 text-title-md">{formatNaira(Number(kobo))}</p>
        </Card>
      ))}
    </div>
  );
}

/**
 * Penny's box on the Business home: type a sale or a cost the way you say it, or tap the mic. Either opens the Add sheet with the
 * words already read (nothing is saved until Save). The example is the artboard's: "sold 5 packs 12500".
 */
export function BusinessBar({ onOpen, b }: { onOpen: (seed: { text?: string; speak?: boolean }) => void; b: Words }) {
  return (
    <form
      data-tour="biz-bar"
      onSubmit={(e) => {
        e.preventDefault();
        const text = String(new FormData(e.currentTarget).get("words") ?? "").trim();
        e.currentTarget.reset();
        onOpen({ text });
      }}
      className="flex min-h-14 items-center gap-2.5 rounded-pp-lg border border-pp-outline bg-pp-surface py-1 pl-3.5 pr-1 focus-within:ring-2 focus-within:ring-pp-brand dark:border-pp-input-border"
    >
      <Sparkle aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-pp-brand" fill="currentColor" fillOpacity={0.2} />
      <label htmlFor="biz-bar-words" className="sr-only">
        {b.barLabel}
      </label>
      <input id="biz-bar-words" name="words" maxLength={200} placeholder={b.barExample} autoComplete="off" enterKeyHint="go" className="h-12 min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-pp-ink-subtle" />
      <button type="button" onClick={() => onOpen({ speak: true })} aria-label={b.speakSaleOrCost} className="grid size-12 shrink-0 place-items-center rounded-pp-md bg-pp-brand text-pp-on-brand transition-colors hover:bg-pp-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand focus-visible:ring-offset-2">
        <Mic aria-hidden size={22} strokeWidth={1.75} />
      </button>
    </form>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** "Profit this week": a bar per day, Monday to Sunday. A day under hangs below the line in amber; a day gone by with nothing logged says "closed"; days to come are faint. */
export function WeekBars({ bars, totalKobo, b }: { bars: WeekBar[]; totalKobo: number; b: Words }) {
  const top = Math.max(1, ...bars.map((d) => Math.abs(d.netProfitKobo)));
  const profitDays = bars.filter((d) => d.netProfitKobo > 0).length;
  const underDays = bars.filter((d) => d.netProfitKobo < 0).length;
  return (
    <Card className="rounded-pp-lg px-3.5 py-3 shadow-none">
      <div className="flex items-baseline justify-between">
        <h2 className="text-label-lg">{b.weekTitle}</h2>
        <span className={cn("pp-num text-label-lg font-bold", totalKobo < 0 ? "text-pp-warning" : "text-pp-income")}>{totalKobo < 0 ? b.underBy(formatNaira(-totalKobo)) : `+${formatNaira(totalKobo)}`}</span>
      </div>
      <div role="img" aria-label={b.weekBarsLabel(profitDays, underDays)} className="mt-1.5 grid grid-cols-7 gap-2">
        {bars.map((d) => {
          const up = d.netProfitKobo > 0 ? Math.max(3, Math.round((d.netProfitKobo / top) * 32)) : 0;
          const down = d.netProfitKobo < 0 ? Math.max(3, Math.round((-d.netProfitKobo / top) * 6)) : 0;
          const closed = d.quiet && !d.future && !d.today;
          return (
            <div key={d.day} className="flex min-w-0 flex-col items-center">
              <div className="flex h-8 w-full items-end">{up > 0 && <div className="w-full rounded-t-[4px] bg-pp-income" style={{ height: up }} />}</div>
              <div className={cn("h-px w-full", d.future ? "bg-pp-outline" : "bg-pp-outline-strong")} />
              <div className="flex h-[18px] w-full flex-col items-center">
                {down > 0 ? (
                  <>
                    <div className="w-full rounded-b-[4px] bg-pp-warning" style={{ height: down }} />
                    <span className="truncate text-label-sm text-pp-warning">{b.weekUnder}</span>
                  </>
                ) : closed ? (
                  <span className="mt-0.5 truncate text-label-sm font-normal text-pp-ink-subtle">{b.weekClosed}</span>
                ) : null}
              </div>
              <span className={cn("mt-0.5 text-label-sm", d.today ? "font-bold text-pp-ink" : "font-normal", d.future ? "text-pp-outline-strong" : !d.today && "text-pp-ink-subtle")}>{DAYS[d.index]}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/** "Money you put in ₦65,200 of ₦250,000": how much the profit has earned back (an 8 px orange bar), and Penny's tip. */
export function PutInCard({ earnedKobo, capitalKobo, percent, tip, b }: { earnedKobo: number; capitalKobo: number; percent: number; tip: PaceTip | null; b: Words }) {
  const month = (m: number) => new Date(2026, m, 1).toLocaleDateString("en-NG", { month: "long" });
  const when = tip?.kind === "by" ? (tip.part === "early" ? b.paceEarly : tip.part === "mid" ? b.paceMid : b.paceLate)(month(tip.month)) : null;
  const tipText = tip ? (tip.kind === "all-back" ? b.tipAllBack : b.tipBackBy(when ?? "")) : null;
  return (
    <Card className="rounded-pp-lg px-3.5 py-3 shadow-none">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-label-lg">{b.putInTitle}</h2>
        <p className="pp-num text-body-sm text-pp-ink-muted">
          <span className="font-bold text-pp-ink">{formatNaira(Math.min(earnedKobo, capitalKobo))}</span>
          {b.putInOf("", formatNaira(capitalKobo))}
        </p>
      </div>
      <div role="progressbar" aria-label={b.earnedBackPercent(percent)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="mt-2 h-2 overflow-hidden rounded-full bg-pp-sunken">
        <div className="h-2 rounded-full bg-pp-brand" style={{ width: `${percent}%` }} />
      </div>
      {tipText && (
        <p className="mt-1.5 text-body-sm text-pp-ink-muted">
          <span className="font-semibold text-pp-on-brand-container dark:text-pp-brand">{b.tipLabel} </span>
          {tipText}
        </p>
      )}
    </Card>
  );
}

/** "Today · sold ₦45,000" and today's business entries, newest first, with "See all 6". */
export function TodaySection({ entries, salesKobo, channelName, onOpen, b, max = 5, look = "home", time }: { entries: LocalEntry[]; salesKobo: number; channelName: (id: string | null) => string | null; onOpen: (id: string) => void; b: Words; max?: number; look?: "home" | "activity"; time: (iso: string) => string }) {
  const shown = entries.slice(0, max);
  return (
    <section aria-labelledby="biz-today" className="space-y-1">
      <div className="flex h-7 items-center justify-between">
        <h2 id="biz-today" className="pp-num text-label-lg">
          {b.todaySold(formatNaira(salesKobo))}
        </h2>
        <Link href="/app/business/activity" className="flex min-h-touch items-center text-label-md text-pp-brand">
          {look === "home" ? b.seeAllCount(entries.length) : b.seeAll}
        </Link>
      </div>
      {shown.length === 0 ? (
        <Card className="rounded-pp-lg px-3.5 py-3 shadow-none">
          <p className="text-body-sm text-pp-ink-muted">{b.todayEmpty}</p>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-pp-lg shadow-none">
          <ul className="divide-y">
            {shown.map((e) => (
              <BusinessEntryLine key={e.id} entry={e} b={b} when={time(e.occurredAt)} channel={channelName(e.accountId)} look={look} onOpen={onOpen} />
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}

/** Nothing logged yet (B2-FirstSale's words, in the place of today's list). The rest of the Home stays drawn at ₦0, so the screen keeps its shape. */
export function FirstSaleCard({ onAdd, b }: { onAdd: () => void; b: Words }) {
  return (
    <Card className="space-y-3 rounded-pp-lg p-4 shadow-none">
      <div className="space-y-1">
        <h2 className="text-title-md">{b.firstTitle}</h2>
        <p className="text-body-sm text-pp-ink-muted">{b.firstBody}</p>
      </div>
      <Button size="app" type="button" block onClick={onAdd} className="gap-2">
        <Plus aria-hidden strokeWidth={2} />
        {b.addToBusiness}
      </Button>
    </Card>
  );
}
