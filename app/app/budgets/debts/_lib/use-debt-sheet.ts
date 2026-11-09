"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef } from "react";

/** Which debt sheet is open. Kept in the address so the phone's Back button closes it instead of leaving the page. */
export type DebtSheetState = { kind: "add" } | { kind: "pay"; id: string | "pick" } | { kind: "debt"; id: string } | null;

/**
 * `?debt=new` (add a debt), `?debt=<id>` (one debt's history and changes), `?pay=<id>` (record a payment), `?pay=pick` (record a
 * payment and choose which debt first).
 */
export function useDebtSheet() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pushed = useRef(false);

  const debt = params.get("debt");
  const pay = params.get("pay");
  const value: DebtSheetState = pay ? { kind: "pay", id: pay } : debt === "new" ? { kind: "add" } : debt ? { kind: "debt", id: debt } : null;
  // From the Add sheet's "paid Tunde 20k": the amount (in naira) and name to start the sheet with. Only a starting point, always editable.
  const prefill = { amount: params.get("amount") ?? "", name: params.get("name") ?? "" };

  const go = useCallback(
    (query: string, replace = false) => {
      if (replace) return router.replace(`${pathname}?${query}`, { scroll: false });
      pushed.current = true;
      router.push(`${pathname}?${query}`, { scroll: false });
    },
    [router, pathname],
  );

  const openAdd = useCallback(() => go("debt=new"), [go]);
  const openDebt = useCallback((id: string) => go(`debt=${encodeURIComponent(id)}`), [go]);
  const openPay = useCallback((id: string | "pick") => go(`pay=${encodeURIComponent(id)}`), [go]);
  /** Swap one sheet for another (history to payment) without adding a step to Back. */
  const switchToPay = useCallback((id: string) => go(`pay=${encodeURIComponent(id)}`, true), [go]);
  const switchToDebt = useCallback((id: string) => go(`debt=${encodeURIComponent(id)}`, true), [go]);
  const close = useCallback(() => {
    // Opened from inside the page: go Back so history stays tidy. Opened from a link or reload: just drop the query.
    if (pushed.current) {
      pushed.current = false;
      router.back();
    } else router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return { value, prefill, openAdd, openDebt, openPay, switchToPay, switchToDebt, close };
}
