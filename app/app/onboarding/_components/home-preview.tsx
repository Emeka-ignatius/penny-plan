import { CategoryTile } from "@/components/category-icons";
import { homeArea } from "@/lib/i18n/areas/home";
import { useCopy } from "@/app/app/_lib/use-t";
import { firstRunArea } from "@/lib/i18n/areas/first-run";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

/** What the person just typed, as the picture shows it. */
export interface LandingEntry {
  kobo: number;
  category: string | null;
  categoryId: string | null;
  account: string | null;
}

/** A made-up day, so the picture has something to subtract from. It is never shown as the person's own number. */
const SAMPLE_DAY_KOBO = 320_000;

/**
 * "This is where it lands": a small picture of the Home screen on the last step, wide screens only. As the person types,
 * the spend they are about to log appears on it and the safe-to-spend number drops by that much. Illustration, not data.
 */
export function HomePreview({ name, entry, lang, className }: { name: string | null; entry: LandingEntry | null; lang: "EN" | "PCM"; className?: string }) {
  const firstRunCopy = useCopy(firstRunArea);
  const home = useCopy(homeArea);
  const left = Math.max(0, SAMPLE_DAY_KOBO - (entry?.kobo ?? 0));
  return (
    <div aria-hidden className={cn("w-full max-w-[340px]", className)}>
      <p className="mb-3 text-overline uppercase text-white/60">{firstRunCopy.landsLabel}</p>
      <div className="rounded-pp-xl bg-white p-5 text-pp-hero shadow-pp-3">
        <p className="font-display text-title-md">{home.hello(name)}</p>
        <div className="mt-3 rounded-pp-lg bg-pp-hero p-4 text-white">
          <p className="text-overline uppercase text-pp-brand-on-dark">{firstRunCopy.safeLabel}</p>
          <p className="font-display text-amount-hero tabular-nums">{formatNaira(left)}</p>
          <p className="mt-1 text-body-sm text-white/65">{firstRunCopy.updatedNow}</p>
        </div>

        {entry && (
          <>
            <p className="mt-4 text-overline uppercase text-slate-500">{firstRunCopy.todayTotal(formatNaira(entry.kobo))}</p>
            <div className="mt-2 flex items-center gap-3 rounded-pp-lg border border-pp-brand-on-dark p-3">
              <CategoryTile categoryId={entry.categoryId} type="EXPENSE" size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-label-lg">{entry.category ?? "…"}</p>
                <p className="truncate text-body-sm text-slate-500">{[entry.account, firstRunCopy.justNow].filter(Boolean).join(" · ")}</p>
              </div>
              <p className="text-label-lg font-bold tabular-nums">{formatNaira(entry.kobo)}</p>
            </div>
          </>
        )}
        <p className="mt-3 rounded-pp-lg border border-dashed border-slate-300 p-3 text-center text-body-sm text-slate-500">{firstRunCopy.nextSpend}</p>
      </div>
    </div>
  );
}
