import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Toaster } from "@/components/ui/sonner";

/** The public pages: landing and the like. The signed-in app has its own shell (app/app/layout.tsx). */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex-1 max-w-full">{children}</div>
      <Toaster richColors />
      <Footer />
    </>
  );
}
