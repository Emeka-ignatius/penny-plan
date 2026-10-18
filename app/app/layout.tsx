import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppFrame } from "@/app/app/_components/app-frame";
import { AppProvider } from "@/app/app/_components/app-provider";
import { auth0 } from "@/lib/auth0";
import { Providers } from "@/app/app/_components/providers";
import { RegisterServiceWorker } from "@/app/app/_components/register-sw";

export const dynamic = "force-dynamic";

/** Every signed-in screen sits behind this one check. Signed-out visitors go to sign in and come straight back. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth0.getSession();
  if (!session) redirect("/auth/login?returnTo=/app");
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
