import { HOME_FAQ } from "@/lib/faq";
import { Eyebrow, LINKS, Lead, Section, SectionTitle } from "./parts";

const STEPS = [
  { title: "Write down what comes in", body: "Salary, business sales, gifts, transfers. Count only what has actually landed, not what you are expecting." },
  { title: "List what you must pay first", body: "Rent, school fees, light, data, transport and any debt you are paying back. These come out before anything else." },
  { title: "Set what is left for the month", body: "What remains after those is yours to spend. Split it across the weeks so it does not all go in the first ten days." },
  { title: "Log every spend, even ₦50", body: "Keke, pure water, airtime, POS charges. Small amounts are where most money disappears, and a diary only works if they are in it." },
];

/** Two things people search for, answered once each: what this kind of app is, and how to budget in naira. */
export function GuideSection() {
  return (
    <Section id="guide" className="bg-white">
      <div className="flex flex-wrap gap-16">
        <div className="min-w-0 flex-[1_1_460px]">
          <Eyebrow>A money diary app made for Nigeria</Eyebrow>
          <SectionTitle>How to budget in naira, step by step</SectionTitle>
          <Lead className="max-w-[560px]">
            Most budgeting advice assumes one bank account and a steady salary. In Nigeria your money is often spread across a bank app, OPay or Moniepoint, cash and your ajo. These four steps work for that.
          </Lead>
          <ol className="mt-10 space-y-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[15px] font-bold text-orange-800">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[19px] font-bold">{s.title}</h3>
                  <p className="mt-1 text-[17px] leading-relaxed text-slate-600">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <a href={LINKS.signUp} className="mt-10 inline-block rounded-xl bg-orange-700 px-7 py-4 text-[17px] font-semibold text-white hover:bg-orange-800">
            Start your diary — free
          </a>
        </div>

        <div className="min-w-0 flex-[1_1_460px]">
          <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-extrabold leading-tight tracking-[-0.02em]">Questions people ask</h2>
          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {HOME_FAQ.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="cursor-pointer list-none text-[17px] font-semibold marker:content-none">{f.q}</summary>
                <p className="mt-2 text-[16px] leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
          <a href="/faq" className="mt-5 inline-block text-[16px] font-semibold text-orange-700 underline underline-offset-2">
            See all questions
          </a>
        </div>
      </div>
    </Section>
  );
}
