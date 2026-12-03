import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";

/**
 * Rendered per request, not prerendered: the Content-Security-Policy (set in middleware) carries a fresh nonce each time,
 * and Next.js can only stamp that nonce onto its inline scripts while rendering dynamically. A statically cached page would
 * ship scripts with no nonce, which the policy then blocks. These pages are small and fully server-rendered for search
 * engines either way; only the CDN caching changes.
 */
export const dynamic = "force-dynamic";

/** The public pages. The landing page draws its own navigation and footer; the signed-in app has its own shell (app/app/layout.tsx). */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="max-w-full flex-1">{children}</div>
      <Toaster richColors />
    </>
  );
}
