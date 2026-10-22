import { Sparkles } from "lucide-react";
import { Eyebrow, Lead, Section, SectionTitle, SpendBar } from "./parts";

/** The one number that matters, and the gentle note that comes with it. */
export function SafeToSpendSection() {
  return (
    <Section>
      <div className="flex flex-wrap items-center gap-16">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
          <div className="rounded-[28px] bg-[#1A2B3D] p-8 text-white">
            <div className="text-xs font-bold tracking-[0.1em] text-orange-300">SAFE TO SPEND TODAY</div>
            <div className="mt-3 font-display text-[clamp(3.5rem,7vw,5.25rem)] font-extrabold leading-none tracking-[-0.03em]">₦3,200</div>
            <SpendBar percent={62} className="mt-6 h-2.5" />
            <div className="mt-3 text-[15px] text-slate-300">₦9,600 left for the week · 3 days to go</div>
          </div>

          <div className="flex items-start gap-3.5 rounded-[20px] bg-orange-100 px-6 py-5 text-orange-900">
            <Sparkles className="mt-0.5 size-[22px] shrink-0 fill-orange-700 text-orange-700" aria-hidden />
            <p className="text-base leading-normal">
              <b>Penny&apos;s note:</b> You spent ₦4,200 on transport this week, ₦800 more than last week. Want a weekly limit for it?
            </p>
          </div>
        </div>

        <div className="min-w-0 flex-[1_1_460px]">
          <Eyebrow>Built for irregular income</Eyebrow>
          <SectionTitle>One number tells you what you can spend today.</SectionTitle>
          <Lead>Paid daily, weekly or whenever money comes in? Set a weekly limit and PennyPlan does the maths. No salary needed, no spreadsheets, no shame when a week runs over.</Lead>
        </div>
      </div>
    </Section>
  );
}
