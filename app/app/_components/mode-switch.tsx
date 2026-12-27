"use client";

import Link from "next/link";
import { businessArea } from "@/lib/i18n/areas/business";
import { cn } from "@/lib/utils";
import { useMyBusiness } from "../_lib/use-my-business";
import { useCopy } from "../_lib/use-t";

const pill = "flex h-10 flex-1 items-center justify-center rounded-md px-4 text-label-md font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pp-brand";

/**
 * Personal | Business: moves between Home and the Business home. Only someone with Business mode on ever sees it; everyone else gets
 * nothing at all. The choice is simply the page you are on (there is no stored setting to forget about).
 */
export function ModeSwitch({ current }: { current: "personal" | "business" }) {
  const b = useCopy(businessArea);
  const my = useMyBusiness();
  if (my.status !== "on") return null;
  return (
    <nav aria-label={b.modeLabel} className="flex w-full max-w-xs gap-1 rounded-lg bg-muted p-1">
      <Link href="/app" aria-current={current === "personal" ? "page" : undefined} className={cn(pill, current === "personal" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground")}>
        {b.modePersonal}
      </Link>
      <Link href="/app/business" aria-current={current === "business" ? "page" : undefined} className={cn(pill, current === "business" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground")}>
        {b.modeBusiness}
      </Link>
    </nav>
  );
}
