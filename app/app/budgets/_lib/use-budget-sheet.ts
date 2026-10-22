"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef } from "react";

/**
 * `?budget=new` or `?budget=<id>`: which budget sheet is open. It lives in the address so the phone's Back button
 * closes the sheet instead of leaving the page (DESIGN.md, URL-addressable sheets).
 */
export function useBudgetSheet() {
  const router = useRouter();
  const pathname = usePathname();
  const value = useSearchParams().get("budget");
  const pushed = useRef(false);

  const open = useCallback(
    (target: "new" | string) => {
      pushed.current = true;
      router.push(`${pathname}?budget=${encodeURIComponent(target)}`, { scroll: false });
    },
    [router, pathname],
  );
  /** Swap which sheet is open (new -> an existing budget) without adding a step to Back. */
  const switchTo = useCallback((next: string) => router.replace(`${pathname}?budget=${encodeURIComponent(next)}`, { scroll: false }), [router, pathname]);
  const close = useCallback(() => {
    // Opened from inside the page: go Back so history stays tidy. Opened from a link or reload: drop the query.
    if (pushed.current) {
      pushed.current = false;
      router.back();
    } else router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return { value, open, switchTo, close };
}
