"use client";

import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { statementArea } from "@/lib/i18n/areas/statement";
import { formatNaira } from "@/lib/money";
import { friendlyError } from "@/lib/messages/messages";
import { requestBusinessStatement } from "@/lib/queries/business";
import { cn } from "@/lib/utils";
import { useApp } from "../../../_components/app-provider";
import { useMyBusiness } from "../../../_lib/use-my-business";
import { useCopy } from "../../../_lib/use-t";
import { statementProblem, statementRequest, type StatementChoice } from "../../../activity/_lib/statement";
import { CostBars } from "../../_components/cost-bars";
import { ProfitBars } from "../../_components/profit-bars";
import { dayWords, daysIn, rangeWords, reportFigures, reportRange } from "../../_lib/report";
import { useBusinessEntries } from "../../_lib/use-business-entries";

/** A day-by-day chart of more days than this is too thin to read; the figures above it already say everything. */
const CHART_DAYS = 62;

function Row({ label, hint, value, strong }: { label: string; hint?: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-3">
      <dt className="min-w-0">
        <span className={cn("block text-body-md", strong && "font-semibold")}>{label}</span>
        {hint && <span className="block text-body-sm text-pp-ink-muted">{hint}</span>}
      </dt>
      <dd className={cn("pp-num shrink-0 text-amount-md", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}

/**
 * The Business report (docs/business_v1/SPEC_BUSINESS.md sections 6, 9 and 10): pick the days, see the whole breakdown, and have the
 * PDF emailed. The figures are worked out on the phone with the same maths and the same days the API uses for the PDF, so the screen
 * and the PDF agree, and the screen works with no signal. Only the email needs a connection.
 */
export function BusinessReport() {
  const b = useCopy(businessArea);
  const s = useCopy(statementArea);
  const router = useRouter();
  const { lang, diary } = useApp();
  const my = useMyBusiness();
  const { entries, ready } = useBusinessEntries();

  const [choice, setChoice] = useState<StatementChoice>("THIS_MONTH");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState<{ text: string; good: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  // No business: Home. A turned-off one: the Business home, which says so and offers the way back on.
  useEffect(() => {
    if (my.status === "off") router.replace("/app");
    if (my.status === "paused") router.replace("/app/business");
  }, [my.status, router]);

  const days = useMemo(() => reportRange(choice, from, to), [choice, from, to]);
  const openingCash = my.status === "on" ? my.business.openingCashKobo : null;
  const f = useMemo(() => ("range" in days && ready ? reportFigures(entries, days.range, openingCash) : null), [days, entries, ready, openingCash]);

  if (my.status !== "on" || !ready) {
    return (
      <div aria-busy="true" aria-label={b.loadingLabel} className="space-y-4">
        <Skeleton className="h-10 w-64 max-w-full rounded-lg" />
        <Skeleton className="h-12 rounded-lg" />
        <Skeleton className="h-40 rounded-pp-xl" />
      </div>
    );
  }

  const choices: [StatementChoice, string][] = [
    ["THIS_WEEK", s.thisWeek],
    ["LAST_WEEK", s.lastWeek],
    ["THIS_MONTH", s.thisMonth],
    ["LAST_MONTH", s.lastMonth],
    ["CUSTOM", s.custom],
  ];
  const problem = "problem" in days ? (days.problem === "futureStart" ? b.futureStart : s[days.problem]) : null;
  // Asking for the dates is not a mistake: show it quietly until both are picked.
  const asking = "problem" in days && days.problem === "pickDates";

  async function send() {
    if (busy) return;
    const request = statementRequest(choice, from, to);
    if ("problem" in request || !("range" in days)) return setMessage({ text: problem ?? s.pickDates, good: false });
    setBusy(true);
    setMessage(null);
    try {
      const result = await requestBusinessStatement(request.body);
      setMessage(result.sent && result.emailedTo ? { text: s.sent(result.emailedTo), good: true } : { text: s.empty, good: false });
    } catch (error) {
      const known = statementProblem(error);
      setMessage({ text: known ? String(s[known]) : friendlyError(error, lang).body, good: false });
    } finally {
      setBusy(false);
    }
  }

  const p = f?.period;
  const net = p?.netProfitKobo ?? 0;

  return (
    <main className="mx-auto max-w-content space-y-5">
      <Link href="/app/business" className="inline-flex h-12 items-center gap-2 text-label-md font-semibold text-pp-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
        <ArrowLeft aria-hidden size={18} strokeWidth={1.75} />
        {b.reportBack}
      </Link>

      <header className="space-y-1">
        <h1 className="truncate text-headline-lg">{b.reportTitle}</h1>
        <p className="text-body-sm text-pp-ink-muted">
          {my.business.name}
          {"range" in days && ` · ${rangeWords(days.range)}`}
        </p>
      </header>

      <section aria-labelledby="range-title" className="space-y-3">
        <h2 id="range-title" className="text-title-md">
          {s.periodLabel}
        </h2>
        <p className="text-body-sm text-pp-ink-muted">{b.reportIntro}</p>
        <div role="group" aria-labelledby="range-title" className="grid grid-cols-2 gap-2">
          {choices.map(([value, label]) => (
            <Button
              key={value}
              type="button"
              variant="ghost"
              aria-pressed={choice === value}
              onClick={() => {
                setChoice(value);
                setMessage(null);
              }}
              className={cn("h-12 rounded-lg bg-muted text-label-md dark:border dark:border-pp-outline", value === "CUSTOM" && "col-span-2", choice === value && "bg-secondary text-secondary-foreground hover:bg-secondary dark:border-pp-selected-border")}>
              {label}
            </Button>
          ))}
        </div>
        {choice === "CUSTOM" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="report-from" className="text-label-md">
                {s.from}
              </Label>
              <Input id="report-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="pp-num h-[52px] rounded-lg px-[14px] text-base" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="report-to" className="text-label-md">
                {s.to}
              </Label>
              <Input id="report-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="pp-num h-[52px] rounded-lg px-[14px] text-base" />
            </div>
          </div>
        )}
        {problem && <p role={asking ? undefined : "alert"} className={cn("text-body-sm", asking ? "text-pp-ink-muted" : "text-pp-warning")}>{problem}</p>}
      </section>

      {f && p && (
        <>
          {f.isEmpty ? (
            <p className="rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center text-body-md text-pp-ink-muted">{b.reportNone}</p>
          ) : (
            <>
              {!f.complete && <p role="status" className="text-body-sm text-pp-ink-muted">{b.reportShort}</p>}

              <Card role="region" aria-labelledby="net-title" className="space-y-1 rounded-pp-xl p-5 shadow-none">
                <h2 id="net-title" className="text-overline uppercase text-pp-ink-muted">
                  {b.rowNet}
                </h2>
                <p className={cn("pp-num text-amount-hero", net >= 0 ? "text-pp-income" : "text-pp-error")}>{formatNaira(net)}</p>
              </Card>

              <Card className="rounded-pp-lg px-4 shadow-none">
                <dl className="divide-y">
                  <Row label={b.rowSales} value={formatNaira(p.salesKobo)} />
                  <Row label={b.rowCostOfGoods} hint={b.rowCostOfGoodsHint} value={formatNaira(p.costOfGoodsKobo)} />
                  <Row label={b.rowGross} hint={b.rowGrossHint} value={formatNaira(p.grossProfitKobo)} />
                  <Row label={b.rowRunning} hint={b.rowRunningHint} value={formatNaira(p.operatingCostsKobo)} />
                  <Row label={b.rowNet} value={formatNaira(net)} strong />
                  <Row label={b.rowMargin} value={p.marginPercent === null ? b.marginNone : `${p.marginPercent}%`} />
                  <Row label={b.rowCapital} value={formatNaira(p.capitalInKobo)} />
                  <Row label={b.rowTakenOut} value={formatNaira(p.withdrawalsKobo)} />
                  {p.bestDay && <Row label={b.bestDay} hint={dayWords(p.bestDay.day)} value={formatNaira(p.bestDay.netProfitKobo)} />}
                  {p.worstDay && p.worstDay.day !== p.bestDay?.day && <Row label={b.lowestDay} hint={dayWords(p.worstDay.day)} value={formatNaira(p.worstDay.netProfitKobo)} />}
                </dl>
              </Card>

              {p.costsByCategory.length > 0 && (
                <section aria-labelledby="costs-title" className="space-y-2">
                  <h2 id="costs-title" className="text-title-md">
                    {b.costsTitle}
                  </h2>
                  <CostBars costs={p.costsByCategory} b={b} />
                </section>
              )}

              {"range" in days && daysIn(days.range) > 1 && daysIn(days.range) <= CHART_DAYS && (
                <section aria-labelledby="days-title" className="space-y-2">
                  <h2 id="days-title" className="text-title-md">
                    {b.dayByDay}
                  </h2>
                  <Card className="rounded-pp-lg p-4 shadow-none">
                    <ProfitBars days={p.daily} profitWord={b.chartProfit} lossWord={b.chartLoss} />
                  </Card>
                </section>
              )}

              {f.allTime && (
                <Card className="space-y-1 rounded-pp-lg p-4 shadow-none">
                  <p className="text-overline uppercase text-pp-ink-muted">{b.rightNow}</p>
                  <p className="text-label-sm text-pp-ink-muted">{b.cashShould}</p>
                  <p className="pp-num text-amount-md">{formatNaira(f.allTime.cashEstimateKobo)}</p>
                  <p className="text-body-sm text-pp-ink-muted">{b.cashNote}</p>
                </Card>
              )}
            </>
          )}
        </>
      )}

      <section aria-labelledby="email-title" className="space-y-3">
        <h2 id="email-title" className="sr-only">
          {b.emailPdf}
        </h2>
        {diary.counts.pending > 0 && <p className="text-body-sm text-pp-ink-muted">{b.emailQuiet}</p>}
        {!diary.online && <p className="text-body-sm text-pp-ink-muted">{s.needsSignal}</p>}
        {message && (
          <p role={message.good ? "status" : "alert"} className={cn("text-body-md", message.good ? "text-pp-income" : "text-pp-warning")}>
            {message.text}
          </p>
        )}
        <Button type="button" size="app" block loading={busy} disabled={!diary.online || !("range" in days)} onClick={() => void send()} className="gap-2">
          <Mail aria-hidden size={20} strokeWidth={1.75} />
          {busy ? b.emailing : b.emailPdf}
        </Button>
        <p className="text-body-sm text-pp-ink-muted">{b.emailNote}</p>
      </section>
    </main>
  );
}
