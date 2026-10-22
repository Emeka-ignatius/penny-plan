import { Check } from "lucide-react";
import Image from "next/image";
import { Eyebrow, Lead, Section, SectionTitle } from "./parts";

function Photo() {
  return (
    <div className="relative min-w-0 flex-[1_1_480px]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-orange-100">
        <Image src="/assets/landing/trader.jpg" alt="A market trader smiling at her phone beside her stall" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
      </div>

      <div className="absolute -right-2 bottom-12 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-[0_16px_40px_rgba(15,23,42,0.16)]">
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-green-100">
          <Check className="size-[18px] text-green-700" strokeWidth={2} aria-hidden />
        </span>
        <span>
          <span className="block text-sm font-bold">Logged ₦4,500 · Food</span>
          <span className="text-xs text-slate-500">₦3,200 still safe to spend today</span>
        </span>
      </div>
    </div>
  );
}

export function PeaceSection() {
  return (
    <Section className="border-t border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-16">
        <Photo />
        <div className="min-w-0 flex-[1_1_440px]">
          <Eyebrow>Peace of mind</Eyebrow>
          <SectionTitle>
            It&apos;s not about having more. It&apos;s about <span className="text-orange-700">knowing.</span>
          </SectionTitle>
          <Lead>You work hard for every naira. When you can see where it goes, Friday stops being a surprise, and that quiet feeling of &ldquo;I&apos;m on top of this&rdquo; comes back.</Lead>
          <Lead className="mt-5">No lectures. No pressure to save what you don&apos;t have. Just a clear picture of your money, every day.</Lead>
        </div>
      </div>
    </Section>
  );
}
