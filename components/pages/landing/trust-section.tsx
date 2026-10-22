import { Section } from "./parts";

const PROMISES = [
  { title: "No transfers. No wallet.", body: "We can't move, hold or lend money, so there is nothing to steal." },
  { title: "Only you see your entries", body: "Your diary is private. Export it or delete everything from Settings." },
  { title: "Works without data", body: "Log offline on any Android phone. It syncs when you're back online." },
];

export function TrustSection() {
  return (
    <Section id="trust" className="bg-slate-900 text-white">
      <h2 className="max-w-[900px] font-display text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-none tracking-[-0.035em]">
        We never touch <span className="text-orange-300">your money.</span>
      </h2>
      <p className="mt-6 max-w-[620px] text-[19px] leading-relaxed text-slate-300">PennyPlan is a diary, not a bank. You don&apos;t link your account or share your PIN. You just tell us what you spent.</p>

      <div className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
        {PROMISES.map((p) => (
          <div key={p.title} className="border-t-2 border-orange-700 pt-5">
            <h3 className="text-xl font-bold">{p.title}</h3>
            <p className="mt-2.5 text-base leading-relaxed text-slate-400">{p.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
