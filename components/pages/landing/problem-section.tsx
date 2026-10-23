import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Lead, Section, SectionTitle } from "./parts";

interface Scrap {
  label: string;
  body: ReactNode;
  className: string;
  labelClassName?: string;
  mono?: boolean;
}

/** The scraps of paper and screens a person's money is scattered across. */
const SCRAPS: Scrap[] = [
  {
    label: "SMS · BANK ALERT",
    mono: true,
    body: (
      <>
        Debit: NGN5,000.00
        <br />
        Desc: TRF to MAMA
        <br />
        Bal: NGN18,240.50
      </>
    ),
    className: "-rotate-2 border border-slate-200 bg-white",
  },
  {
    label: "POS SLIP",
    mono: true,
    body: (
      <>
        WITHDRAWAL 10,000
        <br />
        CHARGE 100
        <br />
        APPROVED
      </>
    ),
    className: "mt-7 rotate-2 border border-slate-200 bg-white",
  },
  {
    label: "AJO NOTEBOOK",
    labelClassName: "text-amber-800",
    body: (
      <span className="text-[15px] italic">
        Week 6 — paid ₦2,000.
        <br />
        Collect in March?
      </span>
    ),
    className: "rotate-[1.5deg] bg-amber-100",
  },
  {
    label: "CASH · NO RECEIPT",
    body: (
      <span className="text-[15px]">
        Keke ₦400
        <br />
        Pure water ₦50
      </span>
    ),
    className: "mt-7 -rotate-[1.5deg] border-[1.5px] border-dashed border-slate-300 bg-white",
  },
];

export function ProblemSection() {
  return (
    <Section>
      <div className="flex flex-wrap items-center gap-16">
        <div className="min-w-0 flex-[1_1_460px]">
          <SectionTitle>
            ₦300 here.
            <br />₦5,000 there.
            <br />
            <span className="text-orange-700">By Friday, it&apos;s gone.</span>
          </SectionTitle>
          <Lead>Your money lives in five places: a bank app, a wallet, POS cash, the money in your pocket and your ajo. Your bank app only sees one of them. PennyPlan sees all five.</Lead>
        </div>

        <div className="grid min-w-0 flex-[1_1_460px] grid-cols-2 gap-4">
          {SCRAPS.map((s) => (
            <div key={s.label} className={cn("rounded-2xl p-[18px]", s.className)}>
              <div className={cn("text-[11px] font-bold tracking-[0.08em] text-slate-500", s.labelClassName)}>{s.label}</div>
              <div className={cn("mt-2 leading-normal", s.mono && "font-mono text-[13px]")}>{s.body}</div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
