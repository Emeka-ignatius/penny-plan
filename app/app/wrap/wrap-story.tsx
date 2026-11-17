"use client";

import { Image as ImageIcon, Share, X } from "lucide-react";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useState, type CSSProperties, type ReactNode, type TouchEvent } from "react";
import { toast } from "sonner";
import { useApp } from "@/app/app/_components/app-provider";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/money";
import { fill } from "@/lib/messages/fill";
import { useRecap, useRefreshRecap, useShareWrap, useStopSharingWrap } from "@/lib/queries/recaps";
import { saveFile, shareMessage, shareOrSavePicture, shareUrl, statusImagePath } from "@/lib/wrap-share";
import { BAR_DOTS, SceneBars, SceneBigDay, SceneBulb, SceneCalendar, SceneFresh, SceneSpent, SceneStreak } from "./wrap-art";
import { dayName, dayOfMonth, monthOf, nextPeriod, nextStreakKeys, shortDay, templateParts, weekdayOf } from "./wrap-format";

const SWIPE_PX = 50;

/** Each page has its own look, drawn from the PennyPlan palette. They are fixed on purpose: the wrap looks the same in light and dark. */
type Look = { bg: string; fg: string; muted: string; accent: string; eyebrow: string; barOff: string; chip: string };
const NAVY: Look = { bg: "#0E1729", fg: "#FFFFFF", muted: "#B4BFD3", accent: "#FB923C", eyebrow: "#FB923C", barOff: "rgba(255,255,255,0.18)", chip: "rgba(255,255,255,0.12)" };
const LOOKS: Record<string, Look> = {
  open: NAVY,
  spent: { bg: "#FFEDD5", fg: "#0F172A", muted: "#475569", accent: "#C2410C", eyebrow: "#9A3412", barOff: "rgba(194,65,12,0.25)", chip: "rgba(15,23,42,0.08)" },
  where: { ...NAVY, bg: "#1A2840" },
  days: { bg: "#C2410C", fg: "#FFFFFF", muted: "#FFEDD5", accent: "#FFFFFF", eyebrow: "#FFEDD5", barOff: "rgba(255,255,255,0.3)", chip: "rgba(0,0,0,0.18)" },
  streak: NAVY,
  tip: { bg: "#F8FAFC", fg: "#0F172A", muted: "#475569", accent: "#C2410C", eyebrow: "#9A3412", barOff: "rgba(15,23,42,0.14)", chip: "rgba(15,23,42,0.08)" },
  close: NAVY,
};

type Slide = { key: string; art: ReactNode; text: ReactNode };

/** A line with blanks, with chosen values (often styled) dropped into them: works in any language's wording. */
const tpl = (line: string, values: Record<string, ReactNode>): ReactNode[] =>
  templateParts(line).map((p, i) => <Fragment key={i}>{"text" in p ? p.text : (values[p.blank] ?? `{${p.blank}}`)}</Fragment>);

const Eyebrow = ({ look, children }: { look: Look; children: ReactNode }) => (
  <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: look.eyebrow }}>
    {children}
  </p>
);
const Title = ({ children }: { children: ReactNode }) => <h1 className="font-display text-[2.5rem] font-extrabold lg:text-[3.25rem] leading-[1.04] tracking-tight">{children}</h1>;
const Body = ({ look, children }: { look: Look; children: ReactNode }) => (
  <p className="text-lg leading-snug" style={{ color: look.muted }}>
    {children}
  </p>
);

/** True from the width where the app shows its side menu (Tailwind "lg"): the wrap then sits inside the page instead of covering it. */
function useWide(): boolean {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);
  return wide;
}

/** Shares a line with no money in it: the number of days, never the amounts. */
async function shareLine(text: string, url: string, copied: string) {
  try {
    if (navigator.share) {
      await navigator.share({ text, url });
      return;
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return; // they closed the share sheet: nothing to say
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast(copied, { duration: 2500 });
  } catch {
    /* no clipboard: nothing more to try */
  }
}

/**
 * A finished month as a story: one idea per full-screen page, each with its own colour and picture. Tap the right side (or swipe
 * left) to go on, the left side to go back. Every figure is the person's own; nothing is praised or scolded, and nobody else's
 * numbers are ever shown.
 */
export function WrapStory({ period }: { period: string }) {
  const { copy } = useApp();
  const recap = useRecap(period);
  const refresh = useRefreshRecap();
  const shareLink = useShareWrap();
  const stopLink = useStopSharingWrap();
  const [shared, setShared] = useState(false);
  const [step, setStep] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const month = monthOf(period);
  const upcoming = monthOf(nextPeriod(period));
  const r = recap.data;
  const total = r ? 5 + (r.topCategories.length ? 1 : 0) + (r.biggestDay ? 1 : 0) : 0; // open, spent, streak, tip, close, + where, + days
  const last = Math.max(0, total - 1);
  const at = Math.min(step, last);
  const go = useCallback((to: number) => setStep(Math.max(0, Math.min(last, to))), [last]);
  const wide = useWide();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(at + 1);
      if (e.key === "ArrowLeft") go(at - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, go]);

  if (recap.isPending) return <div aria-busy="true" aria-label="Loading" className="fixed inset-0 z-[60]" style={{ background: NAVY.bg }} />;
  if (recap.isError || !r) {
    return (
      <main className="mx-auto max-w-md space-y-4">
        <p className="text-body-md text-pp-ink-muted">{copy.wrapNone}</p>
        <Button asChild size="app" block>
          <Link href="/app">{copy.wrapHome}</Link>
        </Button>
      </main>
    );
  }

  const hi = (look: Look, v: ReactNode) => <span style={{ color: look.accent }}>{v}</span>;
  const change = r.previousSpentKobo > 0 ? r.spentKobo - r.previousSpentKobo : null;
  const changeLine = change === null ? null : Math.abs(change) / r.previousSpentKobo < 0.05 ? copy.wrapSame : fill(change < 0 ? copy.wrapLess : copy.wrapMore, { amount: formatNaira(Math.abs(change)) });
  const earned = r.badges.filter((k) => copy.badgeInfo[k]);
  const ahead = nextStreakKeys(r.bestStreak).filter((k) => copy.badgeInfo[k]);
  const share = () =>
    shareLink.mutate(period, {
      onSuccess: ({ token }) => {
        setShared(true);
        void shareLine(shareMessage(fill(copy.wrapShareText, { n: r.daysLogged, days: r.daysInMonth, month }), copy.wrapShareInvite), shareUrl(window.location.origin, token), copy.wrapShareCopied);
      },
      onError: () => toast(copy.wrapShareFailed, { duration: 3000 }),
    });
  // The tall picture for a Status: made by the server from the same secret link, then handed to the share sheet (or saved on a computer).
  const sharePicture = () =>
    shareLink.mutate(period, {
      onSuccess: async ({ token }) => {
        setShared(true);
        try {
          const res = await fetch(statusImagePath(token), { cache: "no-store" });
          if (!res.ok) throw new Error("picture");
          const file = new File([await res.blob()], `pennyplan-wrap-${period}.png`, { type: "image/png" });
          const outcome = await shareOrSavePicture(file, shareMessage(fill(copy.wrapShareText, { n: r.daysLogged, days: r.daysInMonth, month }), copy.wrapShareInvite), navigator as never, saveFile);
          if (outcome === "saved") toast(copy.wrapImageSaved, { duration: 3500 });
        } catch {
          toast(copy.wrapImageFailed, { duration: 3000 });
        }
      },
      onError: () => toast(copy.wrapShareFailed, { duration: 3000 }),
    });
  const stopSharing = () => stopLink.mutate(period, { onSuccess: () => { setShared(false); toast(copy.wrapStopped, { duration: 3000 }); } });

  const slides: Slide[] = [
    {
      key: "open",
      art: <SceneCalendar month={month} logged={r.daysLogged} days={r.daysInMonth} />,
      text: (
        <>
          <Eyebrow look={LOOKS.open}>{month}</Eyebrow>
          <Title>{tpl(copy.wrapOpenTitle, { n: hi(LOOKS.open, r.daysLogged), days: r.daysInMonth })}</Title>
          <Body look={LOOKS.open}>{fill(copy.wrapOpenBody, { month })}</Body>
          {at === 0 && !wide && <p className="pt-3 text-sm" style={{ color: LOOKS.open.muted }}>{copy.wrapTapContinue}</p>}
        </>
      ),
    },
    {
      key: "spent",
      art: <SceneSpent />,
      text: (
        <>
          <Eyebrow look={LOOKS.spent}>{fill(copy.wrapSpentEyebrow, { month })}</Eyebrow>
          <Title>{r.spentKobo > 0 ? tpl(copy.wrapSpentTitle, { amount: <span className="pp-num block" style={{ color: LOOKS.spent.accent }}>{formatNaira(r.spentKobo)}</span> }) : copy.wrapSpentNone}</Title>
          {r.spentKobo > 0 && <Body look={LOOKS.spent}>{copy.wrapSpentBody}</Body>}
          {changeLine && r.spentKobo > 0 && <p className="w-fit rounded-full px-3 py-1 text-sm font-semibold" style={{ background: LOOKS.spent.chip }}>{changeLine}</p>}
        </>
      ),
    },
    ...(r.topCategories.length
      ? [
          {
            key: "where",
            art: <SceneBars shares={r.topCategories.map((c) => c.spentKobo)} />,
            text: (
              <>
                {r.topCategories.length > 1 && <Eyebrow look={LOOKS.where}>{fill(copy.wrapTopEyebrow, { n: r.topCategories.length })}</Eyebrow>}
                <Title>{copy.wrapWhere}</Title>
                <ul className="space-y-3 pt-1">
                  {r.topCategories.map((c, i) => (
                    <li key={c.name} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="flex items-center gap-2 text-base font-medium">
                          <span aria-hidden className="size-2.5 rounded-sm" style={{ background: BAR_DOTS[i] }} />
                          {c.name}
                        </span>
                        <span className="pp-num text-base font-bold">{formatNaira(c.spentKobo)}</span>
                      </div>
                      <div className="h-2 rounded-full" style={{ background: "rgba(255,255,255,0.12)" }}>
                        <div className="h-2 rounded-full" style={{ background: BAR_DOTS[i], width: `${Math.max(4, Math.round((100 * c.spentKobo) / Math.max(r.spentKobo, 1)))}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            ),
          },
        ]
      : []),
    ...(r.biggestDay
      ? [
          {
            key: "days",
            art: <SceneBigDay weekday={weekdayOf(r.biggestDay.date)} day={dayOfMonth(r.biggestDay.date)} month={month} />,
            text: (
              <>
                <Eyebrow look={LOOKS.days}>{copy.wrapBiggestEyebrow}</Eyebrow>
                <Title>{dayName(r.biggestDay.date)}</Title>
                <p className="pp-num font-display text-3xl font-extrabold">{formatNaira(r.biggestDay.spentKobo)}</p>
                <Body look={LOOKS.days}>{copy.wrapBiggestBody}</Body>
                {r.quietStretch && <p className="text-sm" style={{ color: LOOKS.days.muted }}>{fill(copy.wrapQuiet, { n: r.quietStretch.days, from: shortDay(r.quietStretch.from), to: shortDay(r.quietStretch.to) })}</p>}
              </>
            ),
          },
        ]
      : []),
    {
      key: "streak",
      art: <SceneStreak days={r.bestStreak} label={fill(copy.wrapDaysShort, { n: r.bestStreak })} />,
      text: (
        <>
          <Eyebrow look={LOOKS.streak}>{r.bestStreak >= 2 ? copy.wrapStreakEyebrow : copy.wrapBadges}</Eyebrow>
          {r.bestStreak >= 2 ? <Title>{tpl(copy.wrapStreakTitle, { n: hi(LOOKS.streak, r.bestStreak) })}</Title> : <Title>{copy.wrapBadges}</Title>}
          {earned.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {earned.map((k) => (
                <li key={k} className="rounded-full px-3 py-1 text-sm font-semibold" style={{ background: LOOKS.streak.chip }}>
                  {copy.badgeInfo[k].name}
                </li>
              ))}
            </ul>
          )}
          {ahead.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {ahead.map((k, i) => (
                <div key={k} className="rounded-2xl border border-dashed p-3 text-center" style={{ borderColor: "rgba(255,255,255,0.3)" }}>
                  <p className="text-xs" style={{ color: LOOKS.streak.muted }}>{i === 0 ? copy.wrapNext : copy.wrapThen}</p>
                  <p className="text-base font-bold">{copy.badgeInfo[k].name}</p>
                </div>
              ))}
            </div>
          )}
          {earned.length === 0 && <Body look={LOOKS.streak}>{copy.wrapNoBadges}</Body>}
        </>
      ),
    },
    {
      key: "tip",
      art: <SceneBulb hopeful={r.tip.kind !== "MORE_DAYS"} />,
      text: (
        <>
          <Eyebrow look={LOOKS.tip}>{copy.wrapTipTitle}</Eyebrow>
          {r.tip.kind === "MORE_DAYS" ? (
            <>
              <Title>{fill(copy.wrapTipMoreTitle, { month: upcoming })}</Title>
              <Body look={LOOKS.tip}>{copy.wrapTipMoreBody}</Body>
              <Link href="/app/settings/notifications" className="pointer-events-auto flex items-center gap-2 rounded-2xl border bg-white p-3.5 text-base font-medium shadow-sm" style={{ borderColor: "rgba(15,23,42,0.1)" }}>
                <span aria-hidden style={{ color: LOOKS.tip.accent }}>✦</span>
                {copy.wrapTipMoreBox}
              </Link>
            </>
          ) : (
            <>
              <Title>{r.tip.kind === "TOP_CATEGORY" ? copy.wrapTipTopTitle : copy.wrapTipKeepTitle}</Title>
              <Body look={LOOKS.tip}>{r.tipText}</Body>
            </>
          )}
        </>
      ),
    },
    {
      key: "close",
      art: <SceneFresh month={upcoming} note={copy.wrapFresh} />,
      text: (
        <>
          <Title>{copy.wrapCloseTitle}</Title>
          <Body look={LOOKS.close}>{copy.wrapCloseBody}</Body>
          <div className="pointer-events-auto space-y-3 pt-3">
            <div className={wide ? "flex flex-wrap gap-3" : "space-y-3"}>
            <Link href="/app" className={`flex h-14 items-center justify-center rounded-2xl px-6 text-base font-bold text-[#0F172A] ${wide ? "" : "w-full"}`} style={{ background: "#FB923C" }}>
              {copy.wrapHome}
            </Link>
            <div className={wide ? "contents" : "grid grid-cols-2 gap-3"}>
              <button type="button" disabled={shareLink.isPending} onClick={share} className="flex h-14 items-center justify-center gap-2 rounded-2xl border px-6 text-base font-semibold" style={{ borderColor: "rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.06)" }}>
                <Share aria-hidden size={18} strokeWidth={1.75} style={{ color: "#FB923C" }} />
                {copy.wrapShare}
              </button>
              <button
                type="button"
                disabled={refresh.isPending}
                onClick={() => refresh.mutate(period, { onSuccess: () => toast(copy.wrapUpdated, { duration: 2500 }) })}
                className={wide ? "px-2 text-base font-semibold underline underline-offset-4 disabled:opacity-60" : "flex h-14 items-center justify-center rounded-2xl border text-base font-semibold disabled:opacity-60"}
                style={wide ? { color: "#FB923C" } : { borderColor: "rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.1)" }}
              >
                {copy.wrapUpdate}
              </button>
            </div>
            </div>
            <button type="button" disabled={shareLink.isPending} onClick={sharePicture} className={`flex h-14 items-center justify-center gap-2 rounded-2xl border px-6 text-base font-semibold disabled:opacity-60 ${wide ? "" : "w-full"}`} style={{ borderColor: "rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.06)" }}>
              <ImageIcon aria-hidden size={18} strokeWidth={1.75} style={{ color: "#FB923C" }} />
              {copy.wrapShareImage}
            </button>
            <p className="text-sm" style={{ color: LOOKS.close.muted }}>{copy.wrapInvite}</p>
            {shared && (
              <button type="button" disabled={stopLink.isPending} onClick={stopSharing} className="min-h-touch text-sm underline underline-offset-4 disabled:opacity-60" style={{ color: LOOKS.close.muted }}>
                {copy.wrapStopShare}
              </button>
            )}
          </div>
        </>
      ),
    },
  ];

  const slide = slides[at];
  const look = LOOKS[slide.key];
  const onTouchEnd = (e: TouchEvent) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    setStartX(null);
    if (Math.abs(dx) >= SWIPE_PX) go(at + (dx < 0 ? 1 : -1));
  };
  const frame: CSSProperties = { background: look.bg, color: look.fg };
  const bar = (on: boolean) => `h-1 flex-1 rounded-full ${on ? "bg-pp-brand" : "bg-pp-sunken"}`;
  const zone = "absolute inset-y-0 z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FB923C]";

  if (wide) {
    const artLeft = at % 2 === 0; // the picture alternates sides, page by page
    return (
      <main className="mx-auto w-full max-w-6xl space-y-3">
        <div className="grid grid-cols-3 items-center">
          <Link href="/app" className="w-fit text-sm font-medium text-pp-ink-muted hover:text-pp-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
            ‹ {copy.wrapHome}
          </Link>
          <p className="text-center font-display text-lg font-extrabold tracking-tight">{tpl(copy.wrapScreenTitle, { month, wrap: <span className="text-pp-brand">Wrap</span> })}</p>
          <p className="text-right text-sm text-pp-ink-muted">{fill(copy.wrapStep, { i: at + 1, n: slides.length })}</p>
        </div>
        <ol aria-hidden className="flex gap-2">
          {slides.map((s, i) => (
            <li key={s.key} className={bar(i <= at)} />
          ))}
        </ol>
        <section
          key={slide.key}
          aria-live="polite"
          aria-label={fill(copy.wrapStep, { i: at + 1, n: slides.length })}
          className="grid min-h-[34rem] grid-cols-2 items-center gap-10 rounded-[2rem] border p-10 transition-colors duration-300 motion-reduce:transition-none"
          style={{ ...frame, borderColor: look.bg === "#FFEDD5" || look.bg === "#F8FAFC" || look.bg === "#C2410C" ? look.bg : "rgba(255,255,255,0.1)" }}
        >
          <div className={`${artLeft ? "order-1" : "order-2"} flex items-center justify-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300`}>{slide.art}</div>
          <div className={`${artLeft ? "order-2" : "order-1"} max-w-md space-y-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-300`}>{slide.text}</div>
        </section>
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-pp-ink-subtle">{copy.wrapKeysHint}</p>
          <div className="flex gap-3">
            <Button type="button" size="app" variant="secondary" disabled={at === 0} onClick={() => go(at - 1)}>
              {copy.wrapBack}
            </Button>
            {at === last ? (
              <Button type="button" size="app" variant="secondary" onClick={() => setStep(0)}>
                {copy.wrapAgain}
              </Button>
            ) : (
              <Button type="button" size="app" onClick={() => go(at + 1)}>
                {copy.wrapNext}
              </Button>
            )}
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center transition-colors duration-300 motion-reduce:transition-none" style={frame} onTouchStart={(e) => setStartX(e.touches[0].clientX)} onTouchEnd={onTouchEnd}>
      <div className="relative flex h-dvh w-full max-w-md flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <ol aria-hidden className="relative z-10 flex gap-1.5">
          {slides.map((s, i) => (
            <li key={s.key} className="h-1 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none" style={{ background: i <= at ? look.accent : look.barOff }} />
          ))}
        </ol>
        <div className="relative z-10 flex items-center justify-between pb-1 pt-4">
          <p className="font-display text-base font-extrabold tracking-tight">
            PennyPlan <span style={{ color: look.accent }}>Wrap</span>
          </p>
          <Link href="/app" aria-label={copy.wrapHome} className="flex size-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C]" style={{ background: look.chip }}>
            <X aria-hidden size={20} strokeWidth={2} />
          </Link>
        </div>

        {/* The whole page is the "back" and "next" button: left third goes back, the rest goes on. */}
        <button type="button" aria-label={copy.wrapBack} disabled={at === 0} onClick={() => go(at - 1)} className={`${zone} left-0 w-1/3`} />
        <button type="button" aria-label={copy.wrapNext} disabled={at === last} onClick={() => go(at + 1)} className={`${zone} right-0 w-2/3`} />

        <section key={slide.key} aria-live="polite" aria-label={fill(copy.wrapStep, { i: at + 1, n: slides.length })} className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 items-center justify-center py-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300">{slide.art}</div>
          <div className="space-y-3 px-1 pb-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-300">{slide.text}</div>
        </section>
      </div>
    </div>
  );
}
