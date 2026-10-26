"use client";

import { Eye, Lock, ShieldCheck, type LucideIcon } from "lucide-react";
import { useCopy } from "@/app/app/_lib/use-t";
import { firstRunArea } from "@/lib/i18n/areas/first-run";
import { FloatingCards } from "./floating-cards";
import { Logo } from "./shell";

const POINT_ICONS: LucideIcon[] = [ShieldCheck, Lock, Eye];

/** The left panel of the desktop sign-in page: the brand, a picture of what PennyPlan does, and the three promises. */
export function SignInPanel() {
  const firstRunCopy = useCopy(firstRunArea);
  return (
    <>
      <Logo />
      {/* the picture and the line under it sit in the middle of the panel, between the logo and the three promises */}
      <div className="my-auto w-full max-w-[480px] py-8">
        <FloatingCards large />
        <h2 className="mt-12 font-display text-headline-lg xl:text-display-lg">{firstRunCopy.tagline}</h2>
      </div>
      <ul className="space-y-3 text-body-sm text-white/80">
        {firstRunCopy.points.map((point, i) => {
          const Icon = POINT_ICONS[i];
          return (
            <li key={point} className="flex items-center gap-3">
              <Icon aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-white/60" />
              {point}
            </li>
          );
        })}
      </ul>
    </>
  );
}
