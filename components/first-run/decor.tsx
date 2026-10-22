import { firstRunCopy, type DecorHint, type DecorVariant } from "@/lib/messages/first-run-copy";
import { cn } from "@/lib/utils";

/** Where each hint of a screen floats, in the order they are written in first-run-copy. */
const SLOTS: Record<DecorVariant, { place: string; kind: "card" | "dashed" }[]> = {
  signIn: [
    { place: "right-8 top-8 w-48 rotate-[4deg]", kind: "card" },
    { place: "left-[6%] top-[46%] -rotate-[2deg]", kind: "dashed" },
    { place: "bottom-14 left-[14%] w-44 -rotate-[4deg]", kind: "card" },
  ],
  name: [
    { place: "right-12 top-10 rotate-[3deg]", kind: "dashed" },
    { place: "left-[8%] top-[18%] -rotate-[4deg]", kind: "dashed" },
    { place: "bottom-14 left-[16%] -rotate-[3deg]", kind: "dashed" },
  ],
  income: [{ place: "bottom-16 left-[16%] w-48 -rotate-[4deg]", kind: "card" }],
  channels: [
    { place: "right-16 top-8 rotate-[4deg]", kind: "card" },
    { place: "right-[34%] top-14 -rotate-[3deg]", kind: "card" },
    { place: "bottom-16 left-[16%] w-44 -rotate-[4deg]", kind: "card" },
  ],
  first: [
    { place: "right-12 top-10 rotate-[3deg]", kind: "dashed" },
    { place: "bottom-14 left-[28%] -rotate-[3deg]", kind: "dashed" },
  ],
};

/** A four-point spark, the PennyPlan mark for "read for you". */
const Spark = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={cn("absolute size-4 fill-pp-brand-on-dark opacity-40", className)}>
    <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z" />
  </svg>
);

/**
 * The quiet scenery behind the form on a wide screen: a few faint example spends, a couple of sparks and a giant naira
 * sign. Decoration only: hidden on phones, hidden from screen readers, never in the way of a tap.
 */
export function Decor({ variant }: { variant: DecorVariant }) {
  const hints: DecorHint[] = firstRunCopy.decor[variant];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden select-none overflow-hidden lg:block">
      <span className="absolute -bottom-28 -right-8 font-display text-[28rem] font-extrabold leading-none text-white/[0.04]">₦</span>
      <Spark className="left-[22%] top-[14%]" />
      <Spark className="bottom-[22%] right-[10%] size-3" />
      <span className="absolute right-[12%] top-[34%] size-2 rounded-full bg-pp-brand-on-dark opacity-25" />

      {variant === "income" && (
        <div className="absolute right-16 top-8 flex items-end gap-2 opacity-60">
          {[44, 62, 34, 78, 48].map((h, i) => (
            <span key={i} style={{ height: h }} className={cn("w-7 rounded-pp-sm border border-white/10", i === 3 ? "border-pp-error bg-pp-error-container" : "bg-pp-hero")} />
          ))}
        </div>
      )}

      {hints.map((hint, i) => {
        const slot = SLOTS[variant][i];
        if (!slot) return null;
        return slot.kind === "dashed" ? (
          <span key={hint.label} className={cn("absolute rounded-full border border-dashed border-white/15 px-3 py-1.5 text-label-sm text-white/35", slot.place)}>
            {hint.label}
          </span>
        ) : (
          <span key={hint.label} className={cn("absolute rounded-pp-lg border border-white/10 bg-pp-hero px-4 py-3 opacity-60", slot.place)}>
            <span className="block text-body-sm text-white/45">{hint.label}</span>
            {hint.amount && <span className="block text-title-md font-bold tabular-nums text-white/50">{hint.amount}</span>}
          </span>
        );
      })}
    </div>
  );
}
