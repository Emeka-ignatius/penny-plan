"use client";

import { ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCopy } from "@/app/app/_lib/use-t";
import { signInArea } from "@/lib/i18n/areas/sign-in";

/** One button. Tapping it opens the sign-in link, which signs this phone in and goes on to `next`. */
export function ConfirmScreen({ token, next }: { token: string | null; next: string }) {
  const copy = useCopy(signInArea);
  const [opening, setOpening] = useState(false);

  const go = () => {
    if (!token) return;
    setOpening(true);
    const query = new URLSearchParams({ token, callbackURL: next, errorCallbackURL: `/sign-in?error=link&next=${encodeURIComponent(next)}` });
    window.location.assign(`/api/proxy/v1/auth/magic-link/verify?${query}`);
  };

  return (
    <main className="pp-app flex min-h-dvh flex-col bg-pp-stage px-4 pb-8 pt-8 text-pp-on-hero">
      <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col">
        <Image width={150} height={44} src="/assets/penny-plan-trans.png" alt="PennyPlan" priority className="h-9 w-auto" />

        <section className="mt-16 space-y-4" aria-live="polite">
          <ShieldCheck aria-hidden size={40} strokeWidth={1.75} className="text-pp-brand-on-dark" />
          {token ? (
            <>
              <h1 className="font-display text-headline-lg">{copy.confirmTitle}</h1>
              <p className="text-body-lg text-white/80">{copy.confirmBody}</p>
              <Button size="app" block loading={opening} onClick={go}>
                {opening ? copy.confirmOpening : copy.confirmButton}
              </Button>
            </>
          ) : (
            <>
              <h1 className="font-display text-headline-lg">{copy.linkExpired}</h1>
              <p className="text-body-lg text-white/80">{copy.confirmIncomplete}</p>
              <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className={buttonVariants({ size: "app", block: true })}>
                {copy.confirmNewLink}
              </Link>
            </>
          )}
        </section>

        <p className="mt-auto pt-10 text-center text-body-sm text-white/70">{copy.trust}</p>
      </div>
    </main>
  );
}
