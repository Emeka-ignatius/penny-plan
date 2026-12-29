"use client";

import { ChevronLeft, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { businessArea } from "@/lib/i18n/areas/business";
import { statementArea } from "@/lib/i18n/areas/statement";
import { formatNaira } from "@/lib/money";
import { friendlyError } from "@/lib/messages/messages";
import { requestBusinessStatement } from "@/lib/queries/business";
import { cn } from "@/lib/utils";
import { useApp } from "../../../_components/app-provider";
import { categoryName } from "../../../_lib/business-category-name";
import { useMyBusiness } from "../../../_lib/use-my-business";
import { useCopy } from "../../../_lib/use-t";
import { statementProblem } from "../../../activity/_lib/statement";
import { profitWords } from "../../_components/home-parts";
import { dayWords, reportFigures } from "../../_lib/report";
import { keepOf100, reportChoiceRange, shortDay, shortSpan, soldMost, type ReportChoice } from "../../_lib/screens";
import { useBusinessEntries } from "../../_lib/use-business-entries";

/** The cost bar's shades, darkest first (B2-Report: navy to light slate); the rest share the faintest. */
const SHADES = ["var(--pp-ink)", "var(--pp-ink-muted)", "var(--pp-ink-subtle)", "var(--pp-outline-strong)", "var(--pp-outline)"];

function Row({ label, hint, value, strong = false, first = false, tone }: { label: string; hint?: string; value: string; strong?: boolean; first?: boolean; tone?: "income" | "warning" }) {
  return (
    <div className={cn("flex min-h-touch items-center justify-between gap-3 py-2", !first && (strong ? "border-t border-pp-ink" : "border-t border-pp-outline"))}>
      <dt className="min-w-0 flex-1">
        <span className={cn("block", strong ? "text-label-lg font-bold" : "text-body-md")}>{label}</span>
        {hint && <span className="block text-body-sm text-pp-ink-subtle">{hint}</span>}
      </dt>
      <dd className={cn("pp-num shrink-0", strong ? "text-title-md font-bold" : "text-label-lg font-semibold", tone === "income" ? "text-pp-income" : tone === "warning" ? "text-pp-warning" : "text-pp-ink")}>{value}</dd>
    </div>
  );
}

/**
 * The Business report (B2-Report), as the phone app draws it: This week · This month · Last month · All time; one plain sentence ("In
 * December so far, De-Foodies made ₦65,200 profit. You kept ₦35 of every ₦100 you sold."), the breakdown, where the costs went, the best
 * and slowest day, what sold most (from the words of the sales) and Penny's tip, the cash the business should have, then "Email me the
 * PDF statement". The figures are worked out on the phone with the same maths and days the API uses for the PDF, so the two agree and the
 * screen works with no signal. Only the email needs a connection.
 */
export function BusinessReport() {
  const b = useCopy(businessArea);
  const s = useCopy(statementArea);
  const router = useRouter();
  const { lang, diary } = useApp();
  const my = useMyBusiness();
  const { entries, ready } = useBusinessEntries();
  const [choice, setChoice] = useState<ReportChoice>("month");
  const [message, setMessage] = useState<{ text: string; good: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => new Date());

  // No business: Home. A turned-off one: the Business home, which says so and offers the way back on.
  useEffect(() => {
    if (my.status === "off") router.replace("/app");
    if (my.status === "paused") router.replace("/app/business");
  }, [my.status, router]);

  const startedOn = my.status === "on" ? my.business.startedOn : "";
  const openingCash = my.status === "on" ? my.business.openingCashKobo : null;
  const picked = useMemo(() => reportChoiceRange(choice, startedOn, now), [choice, startedOn, now]);
  const f = useMemo(() => (ready ? reportFigures(entries, picked.range, openingCash) : null), [entries, ready, picked, openingCash]);
  const items = useMemo(() => (ready ? soldMost(entries, picked.range) : []), [entries, ready, picked]);

  const back = (
    <Link href="/app/business" aria-label={b.reportBack} className="grid size-12 shrink-0 place-items-center rounded-full text-pp-ink hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
      <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
    </Link>
  );

  if (my.status !== "on" || !f) {
    return (
      <div aria-busy="true" aria-label={b.loadingLabel} className="mx-auto max-w-reading space-y-4">
        <Skeleton className="h-12 rounded-pp-md" />
        <Skeleton className="h-16 rounded-pp-md" />
        <Skeleton className="h-60 rounded-pp-lg" />
      </div>
    );
  }

  const business = my.business;
  const p = f.period;
  const costsTotal = p.costOfGoodsKobo + p.operatingCostsKobo;
  const costs = [...p.costsByCategory].sort((x, y) => y.amountKobo - x.amountKobo).slice(0, 5);
  const monthName = (m: number) => new Date(2026, m, 1).toLocaleDateString("en-NG", { month: "long" });
  const lead =
    choice === "week" ? b.leadWeek(business.name) : choice === "month" ? b.leadMonthSoFar(monthName(now.getMonth()), business.name) : choice === "last" ? b.leadMonth(monthName((now.getMonth() + 11) % 12), business.name) : b.leadSince(dayWords(picked.range.first), business.name);
  const keepNumber = keepOf100(p);
  const keep = keepNumber !== null ? formatNaira(keepNumber * 100) : null;
  const cogs100 = p.salesKobo > 0 ? Math.round((p.costOfGoodsKobo * 100) / p.salesKobo) : null;

  async function send() {
    if (busy) return;
    if (!picked.body) return setMessage({ text: b.allTimeTooLong, good: false });
    setBusy(true);
    setMessage(null);
    try {
      const result = await requestBusinessStatement(picked.body);
      setMessage(result.sent && result.emailedTo ? { text: s.sent(result.emailedTo), good: true } : { text: s.empty, good: false });
    } catch (error) {
      const known = statementProblem(error);
      setMessage({ text: known ? String(s[known]) : friendlyError(error, lang).body, good: false });
    } finally {
      setBusy(false);
    }
  }

  const choices: [ReportChoice, string][] = [
    ["week", b.rangeThisWeek],
    ["month", b.rangeThisMonth],
    ["last", b.rangeLastMonth],
    ["all", b.rangeAllTime],
  ];

  return (
    <main className="mx-auto max-w-reading space-y-4">
      <header className="-ml-3 flex items-center gap-1">
        {back}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-title-md font-bold">{b.reportTitle}</h1>
          <p className="pp-num truncate text-body-sm text-pp-ink-subtle">
            {business.name} · {shortSpan(picked.range, now)}
          </p>
        </div>
      </header>

      <div role="radiogroup" aria-label={b.reportRangeLabel} className="flex gap-1">
        {choices.map(([value, label]) => {
          const on = choice === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setChoice(value);
                setMessage(null);
              }}
              className={cn("h-12 min-w-0 grow truncate rounded-pp-md border px-1.5 text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand", on ? "border-pp-selected-border bg-pp-navy text-pp-on-navy" : "border-pp-outline bg-pp-surface text-pp-ink-muted hover:bg-pp-sunken")}
            >
              {label}
            </button>
          );
        })}
      </div>

      {f.isEmpty ? (
        <Card className="rounded-pp-lg p-6 text-center shadow-none">
          <p className="text-body-md text-pp-ink-muted">{b.reportNone}</p>
        </Card>
      ) : (
        <>
          {!f.complete && (
            <p role="status" className="text-body-sm text-pp-ink-muted">
              {b.reportShort}
            </p>
          )}
          <p className="text-body-md">
            {lead}{" "}
            {p.netProfitKobo >= 0 ? (
              <>
                <span className="pp-num font-bold text-pp-income">{b.leadProfit(formatNaira(p.netProfitKobo))}</span>. {keep ? b.leadKeep(keep) : null}
              </>
            ) : (
              <span className="pp-num font-bold text-pp-warning">{b.leadUnder(formatNaira(-p.netProfitKobo))}</span>
            )}
          </p>

          <Card className="rounded-pp-lg px-4 py-0 shadow-none">
            <dl>
              <Row first label={b.rowSold} value={formatNaira(p.salesKobo)} />
              <Row label={b.rowStockUsed} value={formatNaira(p.costOfGoodsKobo)} />
              <Row label={b.rowRunning} hint={b.rowRunningHint} value={formatNaira(p.operatingCostsKobo)} />
              <Row strong label={b.rowProfit} value={profitWords(b, p.netProfitKobo)} tone={p.netProfitKobo < 0 ? "warning" : "income"} />
              <Row label={b.rowKeep} value={keep ? b.keepOf(keep) : b.marginNone} />
            </dl>
          </Card>

          {costs.length > 0 && (
            <section aria-labelledby="report-costs" className="space-y-2">
              <h2 id="report-costs" className="text-title-md">
                {b.costsWent}
              </h2>
              <Card className="rounded-pp-lg p-4 shadow-none">
                <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-full">
                  {costs.map((c, i) => (
                    <div key={c.category} style={{ flex: Math.max(1, c.amountKobo), background: SHADES[Math.min(i, SHADES.length - 1)] }} />
                  ))}
                </div>
                <ul className="mt-3">
                  {costs.map((c, i) => {
                    const pct = costsTotal > 0 ? Math.round((c.amountKobo * 100) / costsTotal) : 0;
                    return (
                      <li key={c.category} className="flex min-h-[30px] items-center gap-2.5">
                        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: SHADES[Math.min(i, SHADES.length - 1)] }} />
                        <span className="min-w-0 flex-1 truncate text-body-md">{categoryName(b, c.category)}</span>
                        <span className="pp-num text-body-sm text-pp-ink-subtle">{pct}%</span>
                        <span className="pp-num w-[84px] text-right text-label-lg">{formatNaira(c.amountKobo)}</span>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>
          )}

          {p.bestDay && (
            <div className="grid grid-cols-2 gap-3">
              <Card className="rounded-pp-lg px-3.5 py-3 shadow-none">
                <p className="text-body-sm text-pp-ink-muted">{b.bestDay}</p>
                <p className="mt-0.5 text-label-lg">{shortDay(p.bestDay.day)}</p>
                <p className={cn("pp-num mt-0.5 text-label-md", p.bestDay.netProfitKobo < 0 ? "text-pp-warning" : "text-pp-income")}>{p.bestDay.netProfitKobo < 0 ? profitWords(b, p.bestDay.netProfitKobo) : b.dayProfitShort(formatNaira(p.bestDay.netProfitKobo))}</p>
              </Card>
              {p.worstDay && p.worstDay.day !== p.bestDay.day && (
                <Card className="rounded-pp-lg px-3.5 py-3 shadow-none">
                  <p className="text-body-sm text-pp-ink-muted">{b.slowDay}</p>
                  <p className="mt-0.5 text-label-lg">{shortDay(p.worstDay.day)}</p>
                  <p className={cn("pp-num mt-0.5 text-label-md", p.worstDay.netProfitKobo < 0 ? "text-pp-warning" : "text-pp-ink-muted")}>{p.worstDay.netProfitKobo < 0 ? profitWords(b, p.worstDay.netProfitKobo) : b.dayProfitShort(formatNaira(p.worstDay.netProfitKobo))}</p>
                </Card>
              )}
            </div>
          )}

          {items.length > 0 && (
            <section aria-labelledby="report-items" className="space-y-2">
              <h2 id="report-items" className="text-title-md">
                {b.soldMost}
              </h2>
              <Card className="rounded-pp-lg px-4 py-1 shadow-none">
                <ul>
                  {items.map((it) => (
                    <li key={it.name} className="py-2.5">
                      <div className="flex justify-between gap-3">
                        <span className="min-w-0 flex-1 truncate text-body-md">{it.name}</span>
                        <span className="pp-num text-label-lg">{formatNaira(it.salesKobo)}</span>
                      </div>
                      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-pp-sunken">
                        <div className="h-1.5 rounded-full bg-pp-hero dark:bg-pp-chart-bar" style={{ width: `${it.percent}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
              <p className="text-body-sm text-pp-ink-subtle">{b.soldMostNote}</p>
            </section>
          )}

          {cogs100 !== null && p.costOfGoodsKobo > 0 && (
            <p className="rounded-pp-lg bg-pp-brand-container px-4 py-3.5 text-body-md text-pp-on-brand-container">
              <span className="font-bold">{b.tipLead} </span>
              {b.tipStock(formatNaira(cogs100 * 100))}
            </p>
          )}

          {f.allTime && (
            <Card className="space-y-0.5 rounded-pp-lg px-4 py-3 shadow-none">
              <p className="text-label-md text-pp-ink-muted">{b.cashShould}</p>
              <p className="pp-num text-amount-md">{formatNaira(f.allTime.cashEstimateKobo)}</p>
              <p className="text-body-sm text-pp-ink-muted">{b.cashNote}</p>
            </Card>
          )}
        </>
      )}

      <section aria-label={b.emailPdf} className="space-y-2 border-t border-pp-outline pt-3">
        {diary.counts.pending > 0 && <p className="text-body-sm text-pp-ink-muted">{b.emailQuiet}</p>}
        {!diary.online && <p className="text-body-sm text-pp-ink-muted">{s.needsSignal}</p>}
        {message && (
          <p role={message.good ? "status" : "alert"} className={cn("text-body-md", message.good ? "text-pp-income" : "text-pp-warning")}>
            {message.text}
          </p>
        )}
        <Button type="button" size="app" block loading={busy} disabled={!diary.online || f.isEmpty} onClick={() => void send()} className="gap-2">
          <Mail aria-hidden size={20} strokeWidth={1.75} />
          {busy ? b.emailing : b.emailPdf}
        </Button>
        <p className="text-body-sm text-pp-ink-subtle">{b.emailNote}</p>
      </section>
    </main>
  );
}
