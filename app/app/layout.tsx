import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppFrame } from "@/app/app/_components/app-frame";
import { AppProvider } from "@/app/app/_components/app-provider";
import { cookies } from "next/headers";
import { hasSessionCookie, signInPath } from "@/lib/session";
import { Providers } from "@/app/app/_components/providers";
import { RegisterServiceWorker } from "@/app/app/_components/register-sw";

export const dynamic = "force-dynamic";
/** Everything signed-in is personal: never indexed, whichever page forgets to say so. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Every signed-in screen sits behind this one check. Visitors with no sign-in cookie go to sign in and come straight back (a cheap check; the API validates the session on every data call). */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  if (!hasSessionCookie((name) => jar.get(name))) redirect(signInPath("/app"));
  return (
    <Providers>
      <RegisterServiceWorker />
      <Suspense fallback={null}>
        <AppProvider>
          <AppFrame>{children}</AppFrame>
        </AppProvider>
      </Suspense>
    </Providers>
  );
}
