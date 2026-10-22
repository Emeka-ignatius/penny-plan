import { Eyebrow, LINKS } from "./parts";

export function OrganisationsSection() {
  return (
    <section id="orgs" className="px-[clamp(1rem,5vw,5rem)] py-24">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-8 rounded-[28px] border border-slate-200 bg-white p-[clamp(1.75rem,4vw,3.5rem)]">
        <div className="min-w-0 flex-[1_1_520px]">
          <Eyebrow className="mb-3">For cooperatives, employers and MFBs</Eyebrow>
          <h2 className="font-display text-[clamp(1.875rem,3.4vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">Give your members a money diary.</h2>
          <p className="mt-4 max-w-[560px] text-[17px] leading-relaxed text-slate-600">Help your people track spending and plan ahead. You see anonymous group trends, never anyone&apos;s personal entries.</p>
        </div>
        <a href={LINKS.contact} className="rounded-xl bg-slate-900 px-7 py-4 text-[17px] font-semibold text-white hover:bg-slate-800">
          Talk to us
        </a>
      </div>
    </section>
  );
}
