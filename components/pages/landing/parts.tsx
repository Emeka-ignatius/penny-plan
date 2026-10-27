import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Where people go to sign up, sign in, or log on WhatsApp. One sign-in page serves both: new people are created on first sign-in. */
export const LINKS = {
  signUp: "/sign-in",
  signIn: "/sign-in",
  whatsapp: "/app/settings/whatsapp",
  /** PennyPlan's own WhatsApp number (it is public: it is printed on the business profile). Someone not linked yet is told how to link. */
  whatsappChat: "https://wa.me/2349118217944?text=Hi",
  contact: "mailto:support@pennyplan.com.ng",
} as const;

/** A full-width band with the page gutters and a centred 1240px column. */
export function Section({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("px-[clamp(1rem,5vw,5rem)] py-28", className)}>
      <div className="mx-auto max-w-[1240px]">{children}</div>
    </section>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mb-4 text-[13px] font-bold uppercase tracking-[0.1em] text-orange-700", className)}>{children}</p>;
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("font-extrabold leading-[1.02] tracking-[-0.03em] text-[clamp(2.25rem,4.6vw,3.75rem)]", className)}>{children}</h2>;
}

export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mt-7 max-w-[520px] text-[19px] leading-relaxed text-slate-600", className)}>{children}</p>;
}

/** A small rounded label, like the chips PennyPlan shows under what you typed. */
export function Chip({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", dark ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-900")}>{children}</span>;
}

/** The rounded "safe to spend" card with its progress bar, used in the hero phone and the full-size section. */
export function SpendBar({ percent, className }: { percent: number; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-full bg-slate-700", className)}>
      <div className="h-full rounded-full bg-orange-400" style={{ width: `${percent}%` }} />
    </div>
  );
}
