"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { adminCopy } from "@/lib/messages/admin-copy";
import { cn } from "@/lib/utils";
import { percent, scale, shortDate, type BarRow } from "../_lib/format";

/** A headline number: a short label over a big figure. */
export function StatTile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-pp-lg border border-pp-outline bg-pp-surface p-4">
      <p className="text-body-sm text-pp-ink-muted">{label}</p>
      <p className="mt-1 font-display text-headline-lg tabular-nums text-pp-ink">{value}</p>
      {note && <p className="mt-1 text-body-sm text-pp-ink-subtle">{note}</p>}
    </div>
  );
}

/**
 * One bar for each answer, in the order given, in one colour: the length says how many, the number sits at the end of the bar.
 * A bar is never thicker than 20px, square where it starts and rounded at its tip. There is no legend because there is one
 * series; the heading above says what it counts. `total` adds each row's share beside its number.
 */
export function RankedBars({ rows, total, label }: { rows: BarRow[]; total?: number; label: string }) {
  const max = Math.max(0, ...rows.map((r) => r.value));
  return (
    <ul aria-label={label} className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.key} className="space-y-1 sm:flex sm:items-center sm:gap-3 sm:space-y-0" title={`${r.label}: ${r.value}`}>
          <span className="block text-body-md text-pp-ink sm:w-56 sm:shrink-0">{r.label}</span>
          <div className="flex flex-1 items-center gap-3">
            <div aria-hidden className="h-5 flex-1 bg-pp-sunken">
              <div className="h-full rounded-r-[4px] bg-pp-brand" style={{ width: `${scale(r.value, max)}%` }} />
            </div>
            <span className="w-20 shrink-0 text-right text-label-md tabular-nums text-pp-ink">
              {r.value}
              {total ? <span className="ml-1 text-pp-ink-subtle">{percent(r.value, total)}</span> : null}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Sign-ups for each day, oldest first. One colour, thin columns (never wider than 24px) with a rounded top and a square base on one
 * line. Touch or hover a column to read its day in the line above; every day is also in the table view, which is what a keyboard or
 * a screen reader uses.
 */
export function DailyColumns({ days }: { days: Array<{ date: string; count: number }> }) {
  const [table, setTable] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  return <DailyColumnsView days={days} table={table} at={at} onTable={() => setTable((t) => !t)} onAt={setAt} />;
}

/** The chart with no state of its own: which day is touched, and whether the table is showing, are given. */
export function DailyColumnsView({ days, table, at, onTable, onAt }: { days: Array<{ date: string; count: number }>; table: boolean; at: number | null; onTable: () => void; onAt: (i: number | null) => void }) {
  const max = Math.max(0, ...days.map((d) => d.count));
  const total = days.reduce((n, d) => n + d.count, 0);
  const busiest = days.reduce<{ date: string; count: number } | null>((best, d) => (d.count > (best?.count ?? 0) ? d : best), null);
  const readout = at !== null ? adminCopy.signUpsOn(shortDate(days[at].date), days[at].count) : busiest ? adminCopy.perDayBusiest(shortDate(busiest.date), busiest.count) : adminCopy.sourcesEmpty;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="text-body-md text-pp-ink">
          {readout} <span className="text-pp-ink-subtle">· {adminCopy.perDayTotal(total)}</span>
        </p>
        <Button size="sm" variant="ghost" onClick={onTable} className="text-pp-ink-muted">
          {table ? adminCopy.viewChart : adminCopy.viewTable}
        </Button>
      </div>
      {table ? (
        <div className="max-h-72 overflow-y-auto rounded-pp-md border border-pp-outline">
          <table className="w-full text-body-md">
            <thead className="sticky top-0 bg-pp-surface text-left text-body-sm text-pp-ink-muted">
              <tr>
                <th className="px-3 py-2 font-medium">{adminCopy.date}</th>
                <th className="px-3 py-2 text-right font-medium">{adminCopy.signups}</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.date} className="border-t border-pp-outline">
                  <td className="px-3 py-1.5">{shortDate(d.date)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{d.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <div role="group" aria-label={adminCopy.perDayTitle} className="flex h-36 items-end gap-[2px] border-b border-pp-outline" onPointerLeave={() => onAt(null)}>
            {days.map((d, i) => (
              <span key={d.date} title={adminCopy.signUpsOn(shortDate(d.date), d.count)} onPointerEnter={() => onAt(i)} onPointerDown={() => onAt(i)} className="flex h-full min-w-0 flex-1 items-end justify-center">
                <span aria-hidden className={cn("block w-full max-w-[24px] rounded-t-[4px] bg-pp-brand", at === i && "bg-pp-brand-hover")} style={{ height: `${scale(d.count, max)}%` }} />
              </span>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-body-sm text-pp-ink-subtle">
            <span>{shortDate(days[0].date)}</span>
            <span>{shortDate(days[days.length - 1].date)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
