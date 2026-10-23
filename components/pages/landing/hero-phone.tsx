import { Bus, HandCoins, Mic, Smartphone, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Chip, SpendBar } from "./parts";

const FLOATERS = [
  { label: "OPay", className: "left-0 top-10 -rotate-6" },
  { label: "GTBank", className: "right-1 top-36 rotate-[5deg]" },
  { label: "Cash", className: "bottom-28 left-2.5 rotate-[4deg]" },
  { label: "Ajo", className: "bottom-10 right-6 -rotate-[4deg] border-orange-700 bg-orange-700" },
];

const ROWS: { icon: ReactNode; tint: string; title: string; meta: string; amount: string }[] = [
  { icon: <Bus className="size-4 text-blue-700" />, tint: "bg-blue-100", title: "Bus fare", meta: "Cash · 7:40am", amount: "₦300" },
  { icon: <Smartphone className="size-4 text-violet-600" />, tint: "bg-violet-100", title: "Airtime", meta: "GTBank · 9:12am", amount: "₦500" },
  { icon: <HandCoins className="size-4 text-pink-700" />, tint: "bg-pink-100", title: "Gave Mama", meta: "OPay · 11:05am", amount: "₦5,000" },
];

/** A picture of the app on a phone: what you see after typing "rice 4500". Pure markup, no screenshots to keep in sync. */
export function HeroPhone() {
  return (
    <div className="relative flex min-w-0 flex-[1_1_380px] justify-center py-6">
      {FLOATERS.map((f) => (
        <span key={f.label} className={cn("absolute z-10 rounded-full border border-slate-700 bg-[#1A2B3D] px-3.5 py-2 text-[13px] font-semibold text-white", f.className)}>
          {f.label}
        </span>
      ))}

      <div className="h-[620px] w-[300px] -rotate-3 rounded-[46px] bg-slate-950 p-2.5 shadow-[0_40px_80px_rgba(0,0,0,0.45)]">
        <div className="flex size-full flex-col gap-3 overflow-hidden rounded-[36px] bg-slate-50 px-3.5 pb-3.5 pt-10 text-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Good morning</div>
              <div className="text-[17px] font-bold">Ada</div>
            </div>
            <div className="flex size-8 items-center justify-center rounded-full bg-orange-100 text-[13px] font-bold text-orange-900">A</div>
          </div>

          <div className="rounded-[20px] bg-[#1A2B3D] p-4 text-white">
            <div className="text-[10px] font-bold tracking-[0.08em] text-orange-300">SAFE TO SPEND TODAY</div>
            <div className="mt-1 font-display text-3xl font-bold tracking-tight">₦3,200</div>
            <SpendBar percent={62} className="mt-2.5 h-1.5" />
            <div className="mt-2 text-[11px] text-slate-300">₦9,600 left this week · 3 days to go</div>
          </div>

          <div className="flex items-center gap-2 rounded-[14px] border-[1.5px] border-orange-700 bg-white p-3">
            <Sparkles className="size-4 fill-orange-700 text-orange-700" aria-hidden />
            <span className="flex-1 text-sm">
              rice 4500<span className="text-orange-700">|</span>
            </span>
            <span className="flex size-7 items-center justify-center rounded-full bg-orange-700">
              <Mic className="size-3.5 text-white" aria-hidden />
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Chip dark>₦4,500</Chip>
            <Chip>Food</Chip>
            <Chip>OPay</Chip>
            <Chip>Today</Chip>
          </div>

          <div className="mt-1 text-[10px] font-bold tracking-[0.08em] text-slate-500">TODAY · ₦6,300</div>
          <div className="flex flex-col rounded-[14px] border border-slate-200 bg-white">
            {ROWS.map((r) => (
              <div key={r.title} className="flex items-center gap-2.5 border-b border-slate-100 px-3 py-2.5 last:border-0">
                <span className={cn("flex size-[30px] items-center justify-center rounded-[9px]", r.tint)}>{r.icon}</span>
                <span className="flex-1">
                  <span className="block text-[13px] font-semibold">{r.title}</span>
                  <span className="text-[11px] text-slate-500">{r.meta}</span>
                </span>
                <span className="text-[13px] font-bold">{r.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
