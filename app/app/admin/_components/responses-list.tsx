"use client";

import type { UseInfiniteQueryResult, InfiniteData } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { components } from "@/lib/api/schema";
import { adminCopy } from "@/lib/messages/admin-copy";
import { answerLabel, sourceLabel } from "../_lib/format";

type Page = components["schemas"]["ResponsesResponse"];

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** What each person wrote, newest first: their words, the few answers that say how they feel, and how to reach them if they left a way. */
export function ResponsesList({ query }: { query: UseInfiniteQueryResult<InfiniteData<Page>, Error> }) {
  if (query.isError) {
    return (
      <div role="status" className="flex flex-wrap items-center gap-3 text-body-md text-pp-ink-muted">
        {adminCopy.loadFailed}
        <Button size="sm" variant="outline" onClick={() => void query.refetch()}>
          {adminCopy.retry}
        </Button>
      </div>
    );
  }
  if (query.isPending) return <Skeleton className="h-24 w-full" />;

  const items = query.data.pages.flatMap((p) => p.items);
  const total = query.data.pages[0]?.total ?? 0;
  if (items.length === 0) return <p className="text-body-md text-pp-ink-muted">{adminCopy.noAnswers}</p>;

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={`${r.kind}-${r.id}`} className="space-y-2 rounded-pp-md border border-pp-outline p-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-title-sm">{r.name ?? adminCopy.anonymous}</span>
              {r.email && (
                <a href={`mailto:${r.email}`} className="text-body-md text-pp-brand underline-offset-2 hover:underline">
                  {r.email}
                </a>
              )}
              <span className="text-body-sm text-pp-ink-subtle">
                {r.kind === "member" ? adminCopy.member : adminCopy.guest} · {sourceLabel(r.source ?? "direct")} · {day(r.updatedAt)}
                {r.completed ? "" : ` · ${adminCopy.unfinished}`}
              </span>
            </div>
            {r.answers.wish && (
              <p className="whitespace-pre-line text-body-md">
                <span className="text-body-sm text-pp-ink-muted">{adminCopy.wish}: </span>
                {r.answers.wish}
              </p>
            )}
            {r.answers.whatsappNote && (
              <p className="whitespace-pre-line text-body-md">
                <span className="text-body-sm text-pp-ink-muted">{adminCopy.whatsappNote}: </span>
                {r.answers.whatsappNote}
              </p>
            )}
            {(r.answers.disappointed || r.answers.logHow) && (
              <p className="text-body-sm text-pp-ink-muted">
                {[r.answers.logHow && answerLabel("logHow", r.answers.logHow), r.answers.disappointed && `${answerLabel("disappointed", r.answers.disappointed)} if gone`].filter(Boolean).join(" · ")}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-body-sm text-pp-ink-muted">{adminCopy.total(items.length, total)}</p>
        {query.hasNextPage && (
          <Button size="sm" variant="outline" loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
            {adminCopy.loadMore}
          </Button>
        )}
      </div>
    </div>
  );
}
