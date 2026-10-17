"use client";

import { useQuery } from "@tanstack/react-query";
import { createApiClient } from "@/lib/api";
import { formatNaira } from "@/lib/money";
import { homeCopy } from "@/lib/messages/copy";
import type { Lang } from "@/lib/messages/messages";

const api = createApiClient();

/** Today's number, in the server's own kind words. Past the day's amount is shown plainly, never scolded. */
export function SafeToSpend({ lang, refreshKey }: { lang: Lang; refreshKey: number }) {
  const copy = homeCopy(lang);
  const { data, isPending } = useQuery({
    queryKey: ["safe-to-spend", refreshKey],
    queryFn: async () => {
      const res = await api.GET("/v1/budgets/safe-to-spend");
      if (!res.response.ok || !res.data) throw new Error("unavailable");
      return res.data;
    },
    retry: 1,
    staleTime: 60_000,
  });

  if (isPending) return <div aria-hidden className="h-28 animate-pulse rounded-xl bg-muted" />;
  if (!data) return null; // offline or busy: say nothing rather than show an empty box

  return (
    <section aria-labelledby="safe-title" className="rounded-xl border bg-card p-4 shadow-sm">
      <h2 id="safe-title" className="text-sm text-muted-foreground">
        {copy.safeTitle}
      </h2>
      {data.leftTodayKobo !== null && <p className="mt-1 text-3xl font-semibold tabular-nums">{formatNaira(data.leftTodayKobo)}</p>}
      <p className="mt-1 text-sm">{data.message}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        {copy.spentToday}: {formatNaira(data.spentTodayKobo)}
      </p>
    </section>
  );
}
