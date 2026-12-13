import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { DecorVariant } from "@/lib/messages/first-run-copy";
import { cn } from "@/lib/utils";
import { Decor } from "./decor";

/** The PennyPlan logo as a link home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="PennyPlan" className={cn("flex w-fit", className)}>
      <Image width={150} height={44} src="/assets/penny-plan-trans.png" alt="PennyPlan" priority className="h-9 w-auto" />
    </Link>
  );
}

/**
 * The frame of every first-run screen (sign-in and setup). On a phone it is just the deep background, and each screen
 * draws its own single column. From a wide screen up it becomes two panes: a brand panel on the left (`left`), and the
 * form on the right with a few faint hints floating behind it. With `bare` there is no left panel: one wide stage with
 * the logo in the corner (the last step, which shows where the first spend lands).
 */
export function FirstRunShell({ left, decor, bare, children }: { left?: ReactNode; decor: DecorVariant; bare?: boolean; children: ReactNode }) {
  return (
    <div className={cn("pp-app relative min-h-dvh bg-pp-stage text-pp-on-hero", !bare && "lg:grid lg:grid-cols-[minmax(340px,38%)_1fr]")}>
      {!bare && <aside className="relative hidden min-h-dvh flex-col overflow-hidden bg-pp-hero p-8 lg:flex xl:p-12">{left}</aside>}
      <div className="relative min-w-0 lg:min-h-dvh lg:overflow-hidden">
        <Decor variant={decor} />
        {bare && <Logo className="absolute left-12 top-10 z-10 hidden lg:flex" />}
        <div className="relative z-10 lg:flex lg:min-h-dvh lg:items-center lg:justify-center lg:px-10 lg:py-12">{children}</div>
      </div>
    </div>
  );
}
