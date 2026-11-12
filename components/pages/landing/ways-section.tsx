import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HowVideo } from "./how-video";
import { Chip, Eyebrow, LINKS, Section, SectionTitle } from "./parts";

const WAVE = [10, 22, 14, 26, 12, 20, 8, 18, 24, 10];

function Way({ number, title, body, dark, children }: { number: number; title: string; body: string; dark?: boolean; children: ReactNode }) {
  return (
    <article className={cn("flex flex-col gap-5 rounded-3xl p-7", dark ? "bg-slate-900 text-white" : "bg-slate-50")}>
      <div className={cn("font-display text-[56px] font-extrabold leading-none", dark ? "text-orange-300" : "text-orange-700")}>{number}</div>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className={cn("text-base leading-relaxed", dark ? "text-slate-300" : "text-slate-600")}>{body}</p>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

/** The three ways to log an entry: type it, say it, forward it. */
export function WaysSection() {
  return (
    <Section id="how" className="border-y border-slate-200 bg-white">
      <Eyebrow>Zero typing (almost)</Eyebrow>
      <SectionTitle className="max-w-[760px]">Log it the way you already talk.</SectionTitle>

      <div className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
        <Way number={1} title="Type it like a text" body="No forms. Write what you spent the way you'd say it, and PennyPlan fills in the rest.">
          <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="text-[15px]">bus 300 yesterday</div>
            <div className="flex flex-wrap gap-1.5">
              <Chip dark>₦300</Chip>
              <Chip>Transport</Chip>
              <Chip>Yesterday</Chip>
            </div>
          </div>
        </Way>

        <Way dark number={2} title="Say it in your language" body="Hold the mic and speak English, Pidgin, Yoruba, Igbo or Hausa. Perfect when your hands are full.">
          <div className="flex flex-col gap-2.5 rounded-2xl bg-[#1A2B3D] p-3.5">
            <div className="flex h-7 items-center gap-1" aria-hidden>
              {WAVE.map((h, i) => (
                <span key={i} className="w-1 rounded-sm bg-orange-400" style={{ height: h }} />
              ))}
            </div>
            <div className="text-[15px] italic">&ldquo;I buy fuel 3k for gen&rdquo;</div>
            <div className="text-[13px] font-semibold text-orange-300">₦3,000 · Fuel · Cash</div>
          </div>
        </Way>

        <Way number={3} title="Forward it on WhatsApp" body="Got a bank alert? Forward it to PennyPlan on WhatsApp. We read it, log it, and you can undo in one tap.">
          <div className="flex flex-col gap-2 rounded-2xl bg-[#ECE5DD] p-3.5">
            <div className="max-w-[85%] self-end rounded-[12px_12px_2px_12px] bg-[#DCF8C6] px-2.5 py-2 text-[13px]">Debit: NGN5,000.00 TRF to MAMA</div>
            <div className="max-w-[85%] self-start rounded-[12px_12px_12px_2px] bg-white px-2.5 py-2 text-[13px]">
              Logged ₦5,000 · Money given · GTBank. Reply <b>undo</b> to remove.
            </div>
            <a href={LINKS.whatsappChat} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-[#25D366] px-4 text-sm font-semibold text-slate-900 hover:brightness-95">
              Message PennyPlan on WhatsApp
            </a>
          </div>
        </Way>
      </div>

      <HowVideo />
    </Section>
  );
}
