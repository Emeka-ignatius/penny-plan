"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef } from "react";

/**
 * `?<name>=new` or `?<name>=<id>`: which sheet is open on a Settings page. It lives in the address so the phone's Back
 * button closes the sheet instead of leaving the page (DESIGN.md, URL-addressable sheets).
 */
export function useSheetParam(name: string) {
  const router = useRouter();
  const pathname = usePathname();
  const value = useSearchParams().get(name);
  const pushed = useRef(false);

  const open = useCallback(
    (target: "new" | string) => {
      pushed.current = true;
      router.push(`${pathname}?${name}=${encodeURIComponent(target)}`, { scroll: false });
    },
    [router, pathname, name],
  );
  const close = useCallback(() => {
    // Opened from inside the page: go Back so history stays tidy. Opened from a link or reload: drop the query.
    if (pushed.current) {
      pushed.current = false;
      router.back();
    } else router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return { value, open, close };
}
