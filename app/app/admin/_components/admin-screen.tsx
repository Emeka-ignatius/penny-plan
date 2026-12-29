"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminCopy } from "@/lib/messages/admin-copy";
import { surveyQuestions } from "@/lib/messages/survey-copy";
import { useAdminOverview, useAdminResponses, useAdminSurvey } from "@/lib/queries/admin";
import { useMe } from "@/lib/queries/me";
import { cn } from "@/lib/utils";
import { percent, pmfNote, rowsFor, sourceLabel } from "../_lib/format";
import { DailyColumns, RankedBars, StatTile } from "./charts";
import { NoticeCard } from "./notice-card";
import { ResponsesList } from "./responses-list";

const RANGES = [7, 30, 90] as const;

const Section = ({ title, help, children }: { title: string; help?: string; children: ReactNode }) => (
  <section aria-label={title} className="space-y-4 rounded-pp-lg border border-pp-outline bg-pp-surface p-4 sm:p-5">
    <div className="space-y-1">
      <h2 className="text-title-md">{title}</h2>
      {help && <p className="text-body-sm text-pp-ink-muted">{help}</p>}
    </div>
    {children}
  </section>
);

const Problem = ({ onRetry }: { onRetry: () => void }) => (
  <div role="status" className="flex flex-wrap items-center gap-3 text-body-md text-pp-ink-muted">
    {adminCopy.loadFailed}
    <Button size="sm" variant="outline" onClick={onRetry}>
      {adminCopy.retry}
    </Button>
  </div>
);

/** The owner's page. The API refuses anyone else; this only decides what to draw, and says nothing about why to a person who is not the owner. */
export function AdminScreen() {
  const me = useMe();
  if (me.isPending) return <Skeleton className="h-40 w-full" />;
  if (me.data?.role !== "ADMIN") {
    return (
      <main className="mx-auto max-w-reading space-y-2 py-8">
        <h1 className="text-headline-md">{adminCopy.notAdmin}</h1>
        <p className="text-body-md text-pp-ink-muted">{adminCopy.notAdminBody}</p>
      </main>
    );
  }
  return <Dashboard />;
}

function Dashboard() {
  const [days, setDays] = useState<number>(30);
  const overview = useAdminOverview(days);
  const survey = useAdminSurvey();
  const [source, setSource] = useState("");
  const [onlyWithText, setOnlyWithText] = useState(true);
  const responses = useAdminResponses(source, onlyWithText);

  const o = overview.data;
  const stats = survey.data?.stats;

  return (
    <main className="mx-auto max-w-content space-y-5">
      <header className="space-y-1">
        <h1 className="text-headline-lg">{adminCopy.title}</h1>
        <p className="text-body-md text-pp-ink-muted">{adminCopy.intro}</p>
      </header>

      <Section title={adminCopy.notice.title} help={adminCopy.notice.help}>
        <NoticeCard />
      </Section>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={adminCopy.range}>
        <span className="text-body-md text-pp-ink-muted">{adminCopy.range}</span>
        {RANGES.map((n) => (
          <Button key={n} size="sm" variant={days === n ? "default" : "outline"} aria-pressed={days === n} onClick={() => setDays(n)}>
            {adminCopy.days(n)}
          </Button>
        ))}
      </div>

      {overview.isError ? (
        <Problem onRetry={() => void overview.refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label={adminCopy.people} value={o ? String(o.users.total) : "-"} />
            <StatTile label={adminCopy.newPeople(days)} value={o ? String(o.users.newInWindow) : "-"} />
            <StatTile label={adminCopy.active(days)} value={o ? String(o.users.activeInWindow) : "-"} note={o ? percent(o.users.activeInWindow, o.users.total) : undefined} />
            <StatTile label={adminCopy.whatsapp} value={o ? String(o.users.whatsappLinked) : "-"} note={o ? percent(o.users.whatsappLinked, o.users.total) : undefined} />
          </div>

          <Section title={adminCopy.sourcesTitle} help={adminCopy.sourcesHelp}>
            {!o ? (
              <Skeleton className="h-24 w-full" />
            ) : o.signups.bySource.length === 0 ? (
              <p className="text-body-md text-pp-ink-muted">{adminCopy.sourcesEmpty}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-body-md">
                  <thead className="text-left text-body-sm text-pp-ink-muted">
                    <tr>
                      <th className="py-2 pr-3 font-medium">{adminCopy.source}</th>
                      <th className="px-3 py-2 text-right font-medium">{adminCopy.signups}</th>
                      <th className="px-3 py-2 text-right font-medium">{adminCopy.loggedSomething}</th>
                      <th className="py-2 pl-3 text-right font-medium">{adminCopy.rate}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {o.signups.bySource.map((s) => (
                      <tr key={s.source} className="border-t border-pp-outline">
                        <td className="py-2 pr-3">{sourceLabel(s.source)}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{s.signups}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{s.activated}</td>
                        <td className="py-2 pl-3 text-right tabular-nums">{percent(s.activated, s.signups)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          <Section title={adminCopy.perDayTitle}>{o ? <DailyColumns days={o.signups.perDay} /> : <Skeleton className="h-40 w-full" />}</Section>
        </>
      )}

      <Section title={adminCopy.surveyTitle}>
        {survey.isError ? (
          <Problem onRetry={() => void survey.refetch()} />
        ) : !stats ? (
          <Skeleton className="h-40 w-full" />
        ) : stats.respondents.total === 0 ? (
          <p className="text-body-md text-pp-ink-muted">{adminCopy.surveyEmpty}</p>
        ) : (
          <div className="space-y-6">
            <p className="text-body-md text-pp-ink-muted">
              {adminCopy.answered(stats.respondents.total)} · {adminCopy.finished(stats.respondents.done)} · {adminCopy.inApp(stats.respondents.members)} · {adminCopy.visitors(stats.respondents.guests)}
            </p>

            <div className="grid gap-4 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
              <div className="rounded-pp-md bg-pp-sunken p-4">
                <p className="text-body-sm text-pp-ink-muted">{adminCopy.pmfTitle}</p>
                <p className="mt-1 font-display text-display-lg tabular-nums text-pp-ink">{stats.pmf.veryPercent === null ? "-" : `${stats.pmf.veryPercent}%`}</p>
                <p className="mt-2 text-body-sm text-pp-ink-muted">{pmfNote(stats.pmf.answered) ?? adminCopy.pmfBenchmark}</p>
              </div>
              <QuestionBars title={surveyTitleOf("disappointed")} question="disappointed" counts={stats.questions.disappointed} />
            </div>

            <QuestionBars title={surveyTitleOf("logHow")} question="logHow" counts={stats.questions.logHow} />
            <QuestionBars title={surveyTitleOf("ease")} question="ease" counts={stats.questions.ease.counts} note={stats.questions.ease.average === null ? undefined : adminCopy.easeAverage(stats.questions.ease.average)} />
            <QuestionBars title={surveyTitleOf("features")} question="features" counts={stats.questions.features} />
            <QuestionBars title={surveyTitleOf("whatsapp")} question="whatsapp" counts={stats.questions.whatsapp} />
            {Object.keys(stats.questions.whatsappIssues).length > 0 && <QuestionBars title="What went wrong on WhatsApp" question="whatsappIssues" counts={stats.questions.whatsappIssues} />}
            <QuestionBars title={surveyTitleOf("seeMoney")} question="seeMoney" counts={stats.questions.seeMoney} />
          </div>
        )}
      </Section>

      <Section title={adminCopy.answersTitle}>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex min-h-11 items-center gap-2 text-body-md">
            <input type="checkbox" checked={onlyWithText} onChange={(e) => setOnlyWithText(e.target.checked)} className="size-4 accent-[var(--pp-brand)]" />
            {adminCopy.onlyWithText}
          </label>
          <select aria-label={adminCopy.source} value={source} onChange={(e) => setSource(e.target.value)} className={cn("min-h-11 rounded-pp-md border border-pp-outline bg-pp-surface px-3 text-body-md dark:border-pp-input-border")}>
            <option value="">{adminCopy.allSources}</option>
            {(stats?.bySource ?? []).map((s) => (
              <option key={s.source} value={s.source}>
                {sourceLabel(s.source)} ({s.total})
              </option>
            ))}
          </select>
        </div>
        <ResponsesList query={responses} />
      </Section>
    </main>
  );
}

/** The question as it was asked, so a result is read against the exact words. */
const surveyTitleOf = (id: string): string => surveyQuestions.find((q) => q.id === id)?.title ?? id;

function QuestionBars({ title, question, counts, note }: { title: string; question: string; counts: Record<string, number>; note?: string }) {
  const rows = rowsFor(question, counts);
  const answered = question === "features" || question === "whatsappIssues" ? undefined : rows.reduce((n, r) => n + r.value, 0);
  return (
    <div className="space-y-2">
      <h3 className="text-title-sm">{title}</h3>
      {note && <p className="text-body-sm text-pp-ink-muted">{note}</p>}
      {rows.every((r) => r.value === 0) ? <p className="text-body-sm text-pp-ink-subtle">{adminCopy.nobody}</p> : <RankedBars rows={rows} total={answered} label={title} />}
    </div>
  );
}
