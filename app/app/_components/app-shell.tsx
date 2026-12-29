"use client";

import { ArrowLeftRight, ChartNoAxesCombined, CircleCheckBig, CircleUserRound, CloudOff, FileText, LayoutDashboard, LogOut, NotebookText, Plus, RefreshCw, SlidersHorizontal, SquareChartGantt, TriangleAlert, WifiOff, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useApp } from "@/app/app/_components/app-provider";
import { isNavActive, navSide, type NavSide } from "@/app/app/_lib/nav-side";
import { useEffectiveUse } from "@/app/app/_lib/use-effective-use";
import { useMyBusiness } from "@/app/app/_lib/use-my-business";
import { friendlyError } from "@/lib/messages/messages";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Which side the navigation is on (see `navSide`). Held here, above the screens, so Settings can keep the side you came from. */
function useNavSide(): NavSide {
  const pathname = usePathname();
  const { status } = useMyBusiness();
  const [last, setLast] = useState<NavSide>("personal");
  const side = navSide(pathname, last, status);
  useEffect(() => setLast(side), [side]);
  return side;
}

/**
 * Four places around the Add button. The business has its own, so its "Activity" lists business entries and not the person's own.
 * Owner decision, 29 Dec 2026: on the business side someone with both sides gets Home · Activity · ＋ · Report · Personal (Personal is
 * the way back to their own money); a business-only person gets Home · Activity · ＋ · Report · Settings, where Settings opens
 * Business settings. Nav icons are closed shapes so the active tint fill reads cleanly (DESIGN.md, Iconography).
 */
function useNav(side: NavSide): NavItem[] {
  const { copy } = useApp();
  const use = useEffectiveUse();
  if (side === "business") {
    return [
      { href: "/app/business", label: copy.navHome, icon: LayoutDashboard },
      { href: "/app/business/activity", label: copy.navActivity, icon: NotebookText },
      { href: "/app/business/report", label: copy.navReport, icon: FileText },
      use === "business" ? { href: "/app/settings/business", label: copy.navSettings, icon: SlidersHorizontal } : { href: "/app", label: copy.navPersonal, icon: ArrowLeftRight },
    ];
  }
  return [
    { href: "/app", label: copy.navHome, icon: LayoutDashboard },
    { href: "/app/activity", label: copy.navActivity, icon: NotebookText },
    { href: "/app/insights", label: copy.navInsights, icon: ChartNoAxesCombined },
    { href: "/app/budgets", label: copy.navBudgets, icon: SquareChartGantt },
  ];
}

/** The big Add button adds to the side you are on. */
function useAddAction(side: NavSide): () => void {
  const { openAdd, openBusinessAdd } = useApp();
  return () => (side === "business" ? openBusinessAdd() : openAdd());
}

/** "Personal" in the business bar is the way back, never "you are here". */
const isActive = (pathname: string, href: string, side: NavSide) => !(side === "business" && href === "/app") && isNavActive(pathname, href);

/**
 * A small, honest sign of where the entries stand. Never blocks anything. An entry the server refused shows the amber
 * "Check this" mark and opens On this phone (DESIGN.md, States: Needs a look); never red.
 */
function SyncMark() {
  const { diary, copy } = useApp();
  const { online, sync, counts } = diary;
  let icon = <CircleCheckBig aria-hidden size={20} strokeWidth={1.75} className="text-pp-income" />;
  let label = copy.allSaved;
  if (!online) {
    icon = <WifiOff aria-hidden size={20} strokeWidth={1.75} className="text-pp-warning" />;
    label = friendlyError({ offline: true }, "EN").title;
  } else if (counts.rejected > 0) {
    icon = <TriangleAlert aria-hidden size={20} strokeWidth={1.75} className="text-pp-warning" />;
    label = copy.needLook(counts.rejected);
  } else if (sync === "syncing") {
    icon = <RefreshCw aria-hidden size={20} strokeWidth={1.75} className="animate-spin text-pp-ink-muted" />;
    label = copy.waitingToSend(Math.max(counts.pending, 1));
  } else if (counts.pending > 0) {
    icon = <CloudOff aria-hidden size={20} strokeWidth={1.75} className="text-pp-warning" />;
    label = copy.waitingToSend(counts.pending);
  }
  if (online && counts.rejected > 0) {
    return (
      <Link href="/app/settings/phone" className="flex h-touch w-touch items-center justify-center rounded-pp-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand" title={label}>
        {icon}
        <span className="sr-only">{label}</span>
      </Link>
    );
  }
  return (
    <span role="status" className="flex h-touch w-touch items-center justify-center" title={label}>
      {icon}
      <span className="sr-only">{label}</span>
    </span>
  );
}

function TopBar({ side }: { side: NavSide }) {
  const { copy } = useApp();
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-pp-outline bg-pp-surface px-4 shadow-pp-2 lg:hidden">
      <Link href={side === "business" ? "/app/business" : "/app"} className="flex items-center" aria-label="PennyPlan">
        <Image width={100} height={100} src="/assets/penny-plan-trans.png" alt="" className="h-7 w-auto" />
      </Link>
      <div className="flex items-center">
        <SyncMark />
        <Link href="/app/settings" aria-label={copy.navSettings} className="flex h-touch w-touch items-center justify-center rounded-pp-md text-pp-ink hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand">
          <CircleUserRound aria-hidden size={26} strokeWidth={1.75} />
        </Link>
      </div>
    </header>
  );
}

function BottomNav({ side }: { side: NavSide }) {
  const pathname = usePathname();
  const { copy } = useApp();
  const add = useAddAction(side);
  const [first, second, third, fourth] = useNav(side);
  const link = (item: NavItem) => {
    const active = isActive(pathname, item.href, side);
    const Icon = item.icon;
    return (
      <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand", active ? "text-pp-brand" : "text-pp-ink-muted")}>
        {active && <span aria-hidden className="absolute top-1 h-1 w-1 rounded-full bg-pp-brand" />}
        <Icon aria-hidden size={24} strokeWidth={1.75} fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.15 : 0} />
        {item.label}
      </Link>
    );
  };
  return (
    <nav data-tour="nav" aria-label={copy.navMain} className="fixed inset-x-0 bottom-0 z-30 flex h-[calc(theme(spacing.nav)+env(safe-area-inset-bottom))] items-stretch border-t border-pp-outline bg-pp-surface pb-[env(safe-area-inset-bottom)] shadow-pp-2 lg:hidden">
      {link(first)}
      {link(second)}
      <div className="relative flex flex-1 items-start justify-center">
        <button type="button" data-tour="add" onClick={add} aria-label={copy.addTitle} className="pp-motion -mt-3 flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full bg-pp-brand text-pp-on-brand shadow-pp-2 transition duration-150 ease-pp hover:bg-pp-brand-hover active:scale-95 active:bg-pp-brand-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand focus-visible:ring-offset-2 focus-visible:ring-offset-pp-surface">
          <Plus aria-hidden size={28} strokeWidth={2} />
        </button>
        <span className="pointer-events-none absolute bottom-2 text-label-sm text-pp-ink-muted">{copy.navAdd}</span>
      </div>
      {link(third)}
      {link(fourth)}
    </nav>
  );
}

function SideRail({ side }: { side: NavSide }) {
  const pathname = usePathname();
  const { copy } = useApp();
  const add = useAddAction(side);
  const items = useNav(side);
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-rail flex-col gap-2 bg-pp-hero p-4 text-pp-on-hero lg:flex">
      <Link href={side === "business" ? "/app/business" : "/app"} className="mb-2 flex items-center px-2 py-3" aria-label="PennyPlan">
        <Image width={120} height={120} src="/assets/penny-plan-trans.png" alt="" className="h-8 w-auto brightness-0 invert" />
      </Link>
      <button type="button" data-tour="add" onClick={add} className={cn(buttonVariants({ size: "app", block: true }), "bg-pp-brand text-pp-on-brand")}>
        <Plus aria-hidden size={22} strokeWidth={2} />
        {copy.addTitle}
      </button>
      <nav data-tour="nav" aria-label={copy.navMain} className="mt-2 flex flex-1 flex-col gap-1">
        {[...items.filter((i) => i.href !== "/app/settings/business"), { href: "/app/settings", label: copy.navSettings, icon: SlidersHorizontal }].map((item) => {
          const active = isActive(pathname, item.href, side);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex h-12 items-center gap-3 rounded-pp-md px-3 text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark", active ? "bg-pp-navy text-pp-brand-on-dark" : "text-pp-on-hero/80 hover:bg-pp-navy/60")}>
              <Icon aria-hidden size={24} strokeWidth={1.75} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      {/* A plain link, not next/link: a prefetch of /sign-out would sign the person out without a tap. */}
      <a href="/sign-out" className="flex h-12 items-center gap-3 rounded-pp-md px-3 text-label-lg text-pp-on-hero/80 hover:bg-pp-navy/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand-on-dark">
        <LogOut aria-hidden size={24} strokeWidth={1.75} />
        {copy.navSignOut}
      </a>
      <div className="flex items-center gap-2 px-3 text-body-sm text-pp-on-hero/80">
        <SyncMark />
      </div>
    </aside>
  );
}

/** The signed-in frame (DESIGN.md, Layout): top bar + bottom nav on a phone, navy side rail on a wide screen. */
export function AppShell({ children, banner }: { children: ReactNode; banner?: ReactNode }) {
  const side = useNavSide();
  return (
    <div className="pp-app min-h-dvh bg-pp-canvas text-pp-ink lg:pl-rail">
      <SideRail side={side} />
      <TopBar side={side} />
      {banner}
      <div className="mx-auto w-full max-w-content px-4 pb-[calc(theme(spacing.nav)+2.5rem+env(safe-area-inset-bottom))] pt-4 lg:px-8 lg:pb-12 lg:pt-8">{children}</div>
      <BottomNav side={side} />
    </div>
  );
}
