import Image from "next/image";
import { LINKS } from "./parts";

const FOOTER_LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#trust", label: "How we protect you" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: LINKS.contact, label: "Contact" },
];

export function LandingFooter() {
  return (
    <footer className="bg-slate-900 px-[clamp(1rem,5vw,5rem)] py-12 text-sm text-slate-400">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-6">
        <Image src="/assets/penny-plan-trans.png" alt="PennyPlan" width={120} height={35} className="h-7 w-auto" />
        <div className="flex flex-wrap gap-6">
          {FOOTER_LINKS.map((l) => (
            <a key={l.label} href={l.href} className="text-slate-300 hover:text-white">
              {l.label}
            </a>
          ))}
        </div>
        <span>Made in Lagos · © {new Date().getFullYear()} PennyPlan</span>
      </div>
    </footer>
  );
}
