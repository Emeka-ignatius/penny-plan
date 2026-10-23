import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";

/** The public pages. The landing page draws its own navigation and footer; the signed-in app has its own shell (app/app/layout.tsx). */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="max-w-full flex-1">{children}</div>
      <Toaster richColors />
    </>
  );
}
