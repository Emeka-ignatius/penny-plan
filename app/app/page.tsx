import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HomeScreen } from "@/features/home/home-screen";
import { auth0 } from "@/lib/auth0";
import { Providers } from "./providers";
import { RegisterServiceWorker } from "./register-sw";

export const metadata: Metadata = { title: "My diary | PennyPlan" };
export const dynamic = "force-dynamic";

export default async function AppHome() {
  // Signed-out visitors go to sign in and come straight back here.
  const session = await auth0.getSession();
  if (!session) redirect("/auth/login?returnTo=/app");
  return (
    <Providers>
      <RegisterServiceWorker />
      <HomeScreen />
    </Providers>
  );
}
