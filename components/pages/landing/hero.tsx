import { MessageCircle } from "lucide-react";
import { HeroPhone } from "./hero-phone";
import { LandingNav } from "./landing-nav";
import { LINKS } from "./parts";

/** The dark top of the page: navigation, the promise, and the app on a phone. */
export function Hero() {
  return (
    <header className="overflow-hidden bg-slate-900 px-[clamp(1rem,5vw,5rem)] pb-24 text-white md:pb-56">
      <LandingNav />

      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-14 pt-12">
        <div className="min-w-0 flex-[1_1_520px]">
          <p className="mb-5 text-[13px] font-bold uppercase tracking-[0.1em] text-orange-300">
            PennyPlan: The money diary that listens
          </p>
          <h1 className="font-display text-[clamp(3rem,7vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Where did all my money <span className="text-orange-300">go?</span>
          </h1>
          <p className="mt-7 max-w-[560px] text-[clamp(1.125rem,1.6vw,1.3rem)] leading-relaxed text-slate-300">
            Type it, say it in Pidgin, or forward your bank alert. Every naira
            from OPay, your bank, cash and your ajo lands in one simple diary.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={LINKS.signUp}
              className="rounded-xl bg-orange-700 px-7 py-4 text-[17px] font-semibold text-white hover:bg-orange-800">
              Start your diary — free
            </a>
            <a
              href={LINKS.whatsapp}
              className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-slate-700 px-6 py-4 text-[17px] font-semibold text-white hover:border-slate-500">
              <MessageCircle className="size-5 text-orange-300" aria-hidden />
              Log on WhatsApp
            </a>
          </div>
          <p className="mt-5 text-sm text-slate-400">
            Works offline · No bank login needed · We never hold your money
          </p>
        </div>

        <HeroPhone />
      </div>
    </header>
  );
}
