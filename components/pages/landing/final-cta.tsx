import { LINKS, Section } from "./parts";

export function FinalCta() {
  return (
    <Section className="bg-orange-700 text-center text-white">
      <h2 className="mx-auto max-w-[900px] font-display text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-none tracking-[-0.035em]">Know where every naira goes.</h2>
      <p className="mx-auto mt-6 max-w-[560px] text-[19px] leading-relaxed text-orange-100">Your first entry takes less than a minute. Free to start.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <a href={LINKS.signUp} className="rounded-xl bg-white px-7 py-4 text-[17px] font-bold text-orange-800 hover:bg-orange-50">
          Start your diary — free
        </a>
        <a href={LINKS.whatsapp} className="rounded-xl bg-slate-900 px-7 py-4 text-[17px] font-semibold text-white hover:bg-slate-800">
          Log on WhatsApp
        </a>
      </div>
    </Section>
  );
}
