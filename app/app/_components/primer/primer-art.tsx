import { useT } from "../../_lib/use-t";

/** What a notification from PennyPlan looks like, in two cards on the edge of a phone: the picture on the "turn on notifications" screen. */
export function NotificationArt() {
  const t = useT();
  const samples = [
    { key: 1, title: t("primer.notify.sample1.title"), body: t("primer.notify.sample1.body"), when: t("primer.notify.sample1.when") },
    { key: 2, title: t("primer.notify.sample2.title"), body: t("primer.notify.sample2.body"), when: t("primer.notify.sample2.when") },
  ];
  return (
    <div aria-hidden className="mx-auto h-[250px] w-full max-w-[400px] overflow-hidden rounded-t-[40px] border border-b-0 border-white/10 px-4 pt-8">
      <div className="space-y-3">
        {samples.map((sample) => (
          <div key={sample.key} className="flex items-start gap-3 rounded-pp-xl border border-white/10 bg-pp-hero px-4 py-3 text-left shadow-pp-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- a 40px app icon already on this site; no need for the image optimiser */}
            <img src="/icons/android-chrome-192x192.png" alt="" width={40} height={40} className="size-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-2 text-label-md">
                <span className="truncate">{sample.title}</span>
                <span className="shrink-0 text-label-sm text-white/50">{sample.when}</span>
              </p>
              <p className="text-body-sm text-white/70">{sample.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A home screen with PennyPlan's icon picked out among the others: the picture on the "install" screen. */
export function InstallArt() {
  return (
    <div aria-hidden className="mx-auto grid w-full max-w-[300px] grid-cols-4 gap-4 rounded-pp-xl border border-white/10 bg-pp-hero/50 p-5">
      {Array.from({ length: 8 }, (_, i) =>
        i === 5 ? (
          <div key={i} className="flex flex-col items-center gap-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- the app's own icon, shown small */}
            <img src="/icons/android-chrome-192x192.png" alt="" width={56} height={56} className="size-14 rounded-pp-lg ring-2 ring-pp-brand-on-dark ring-offset-2 ring-offset-pp-stage" />
            <span className="text-label-sm">PennyPlan</span>
          </div>
        ) : (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <span className="size-14 rounded-pp-lg bg-white/10" />
            <span className="h-2 w-10 rounded-full bg-white/10" />
          </div>
        ),
      )}
    </div>
  );
}
