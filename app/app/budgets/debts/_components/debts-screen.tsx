"use client";

import { ChevronLeft, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DEBT_REPAYMENT_CATEGORY_ID } from "@/lib/debts/constants";
import { debtsArea } from "@/lib/i18n/areas/debts";
import { formatNaira } from "@/lib/money";
import { markCelebrated } from "@/lib/offline-sync/debts";
import { useBudgets } from "@/lib/queries/budgets";
import { useApp } from "@/app/app/_components/app-provider";
import { useLocalDebts } from "@/app/app/_lib/use-local-debts";
import { useCopy } from "@/app/app/_lib/use-t";
import { everythingCleared, groupDebts, needingMoment, pageSummary } from "../_lib/debt-view";
import { useDebtSheet } from "../_lib/use-debt-sheet";
import { ClearedMoment } from "./cleared-moment";
import { DebtRow } from "./debt-row";
import { DebtSummary } from "./debt-summary";

// Each sheet is fetched the first time it is wanted, so this page opens fast on a slow connection.
const AddDebtSheet = dynamic(() => import("./add-debt-sheet").then((m) => m.AddDebtSheet), { ssr: false });
const PaySheet = dynamic(() => import("./pay-sheet").then((m) => m.PaySheet), { ssr: false });
const DebtSheet = dynamic(() => import("./debt-sheet").then((m) => m.DebtSheet), { ssr: false });

/**
 * My Debts: who the person owes and how much is left. Everything here comes from the phone's own copy, so it opens at once and
 * works with no signal; a change is saved on the phone first and sent when there is a connection. PennyPlan only keeps the
 * record: it never pays anyone and never contacts anyone.
 */
export function DebtsScreen() {
  const d = useCopy(debtsArea);
  const { copy, diary, syncAndRefresh } = useApp();
  const views = useLocalDebts();
  const sheet = useDebtSheet();
  const budgets = useBudgets();

  // A sheet is fetched the first time it is wanted; once wanted it stays, so closing it still animates.
  const [wanted, setWanted] = useState({ add: false, pay: false, debt: false });
  // Keyed on the kind (a string), not the object, which is new on every render; and a no-change returns the same state, so it cannot loop.
  const wantedKind = sheet.value?.kind;
  useEffect(() => {
    if (wantedKind) setWanted((w) => (w[wantedKind] ? w : { ...w, [wantedKind]: true }));
  }, [wantedKind]);

  const list = useMemo(() => views ?? [], [views]);
  const { open, cleared, forgiven } = useMemo(() => groupDebts(list), [list]);
  const summary = useMemo(() => pageSummary(list), [list]);

  // "I will clear ₦20,000 a month" is an ordinary budget on the debt repayment category: show how it is going.
  const plan = budgets.data?.find((b) => b.categoryId === DEBT_REPAYMENT_CATEGORY_ID && b.period === "MONTH");
  const planned = plan ? { plannedKobo: plan.amountKobo, paidKobo: plan.spentKobo } : null;

  // A debt that is cleared gets its moment once, here or on whichever phone sees it first; it remembers, so no phone shows it twice.
  const [moment, setMoment] = useState<{ text: string; big: boolean } | null>(null);
  const shown = useRef(new Set<string>());
  useEffect(() => {
    if (!views) return;
    const todo = needingMoment(views).filter((v) => !shown.current.has(v.debt.id));
    if (todo.length === 0) return;
    todo.forEach((v) => shown.current.add(v.debt.id));
    setMoment({ text: d.cleared(todo[0].debt.personName, formatNaira(todo[0].figures.totalKobo)), big: everythingCleared(views) });
    void Promise.all(todo.map((v) => markCelebrated(diary.db, v.debt.id)))
      .then(() => diary.refresh())
      .then(() => syncAndRefresh());
  }, [views, d, diary, syncAndRefresh]);

  const add = (
    <Button type="button" size="app" className="shrink-0 gap-2" onClick={sheet.openAdd}>
      <Plus aria-hidden strokeWidth={2} />
      {d.add}
    </Button>
  );

  return (
    <main className="mx-auto max-w-content space-y-4">
      <Link href="/app/budgets" className="-ml-1 inline-flex min-h-touch items-center gap-1 text-label-md text-pp-brand">
        <ChevronLeft aria-hidden size={18} strokeWidth={1.75} />
        {copy.navBudgets}
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-headline-lg">{d.title}</h1>
          <p className="text-body-md text-muted-foreground">{d.subtitle}</p>
        </div>
        {list.length > 0 && add}
      </div>

      {views === null ? (
        <div aria-busy="true" aria-label="Loading" className="space-y-3">
          <Skeleton className="h-56 rounded-pp-xl" />
          <Skeleton className="h-24 rounded-pp-lg" />
          <Skeleton className="h-24 rounded-pp-lg" />
        </div>
      ) : list.length === 0 ? (
        <div className="space-y-3 rounded-pp-lg border border-dashed border-pp-outline-strong p-6 text-center">
          <p className="text-title-md">{d.emptyTitle}</p>
          <p className="text-body-md text-pp-ink-muted">{d.emptyBody}</p>
          <p className="text-body-sm text-pp-ink-muted">{d.emptyHint}</p>
          {add}
        </div>
      ) : (
        <>
          {moment && <ClearedMoment text={moment.text} big={moment.big} onClose={() => setMoment(null)} />}

          {open.length > 0 ? (
            <>
              <DebtSummary summary={summary} planned={planned} />
              <section aria-labelledby="debts-open" className="space-y-2">
                <h2 id="debts-open" className="text-overline uppercase text-pp-ink-muted">
                  {d.openTitle}
                </h2>
                <ul className="space-y-2">
                  {open.map((v) => (
                    <DebtRow key={v.debt.id} view={v} onOpen={sheet.openDebt} onPay={sheet.openPay} />
                  ))}
                </ul>
              </section>
            </>
          ) : (
            !moment && <p className="rounded-pp-lg bg-pp-brand-container p-4 text-center text-body-md text-pp-on-brand-container">{d.allCleared}</p>
          )}

          {cleared.length > 0 && (
            <details className="group rounded-pp-lg border border-pp-outline bg-pp-surface">
              <summary className="flex min-h-touch cursor-pointer items-center justify-between px-4 text-label-md">
                {d.clearedTitle} <span className="pp-num font-normal text-pp-ink-muted">{cleared.length}</span>
              </summary>
              <ul className="space-y-2 p-3 pt-0">
                {cleared.map((v) => (
                  <DebtRow key={v.debt.id} view={v} onOpen={sheet.openDebt} onPay={sheet.openPay} />
                ))}
              </ul>
            </details>
          )}
          {forgiven.length > 0 && (
            <details className="group rounded-pp-lg border border-pp-outline bg-pp-surface">
              <summary className="flex min-h-touch cursor-pointer items-center justify-between px-4 text-label-md">
                {d.forgivenTitle} <span className="pp-num font-normal text-pp-ink-muted">{forgiven.length}</span>
              </summary>
              <ul className="space-y-2 p-3 pt-0">
                {forgiven.map((v) => (
                  <DebtRow key={v.debt.id} view={v} onOpen={sheet.openDebt} onPay={sheet.openPay} />
                ))}
              </ul>
            </details>
          )}

          <p className="text-center text-body-sm text-pp-ink-subtle">{d.recordOnly}</p>
        </>
      )}

      {(wanted.add || sheet.value?.kind === "add") && <AddDebtSheet open={sheet.value?.kind === "add"} views={list} prefill={sheet.prefill} onClose={sheet.close} />}
      {(wanted.pay || sheet.value?.kind === "pay") && <PaySheet target={sheet.value?.kind === "pay" ? sheet.value.id : null} views={list} prefillAmount={sheet.prefill.amount} prefillNote={sheet.prefill.note} onClose={sheet.close} />}
      {(wanted.debt || sheet.value?.kind === "debt") && <DebtSheet debtId={sheet.value?.kind === "debt" ? sheet.value.id : null} views={list} onClose={sheet.close} onPay={sheet.switchToPay} />}
    </main>
  );
}
