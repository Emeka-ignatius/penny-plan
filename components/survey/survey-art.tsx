const ORANGE = "#FB923C";
const ORANGE_DEEP = "#C2410C";
const ORANGE_LIGHT = "#FDBA74";
const NAVY = "#0F172A";

export type Face = "smile" | "grin" | "flat" | "frown" | "sad";

/** Which face Penny pulls for each score from 1 (very hard) to 5 (very easy). */
export const faceForScore = (score: number | undefined): Face => (score === undefined ? "smile" : score >= 5 ? "grin" : score === 4 ? "smile" : score === 3 ? "flat" : score === 2 ? "frown" : "sad");

/**
 * Penny's face on its own: an orange coin with a dashed rim. Plain SVG, drawn in a 100 x 100 box, hidden from screen readers
 * (the words beside it say everything). `ear` adds the little curl on top used on the opening and closing screens.
 */
export function PennyFace({ face = "smile", ear = false, className }: { face?: Face; ear?: boolean; className?: string }) {
  const eyes =
    face === "grin" ? (
      <g fill="none" stroke={NAVY} strokeWidth={4.5} strokeLinecap="round">
        <path d="M31 44 Q38 37 45 44" />
        <path d="M55 44 Q62 37 69 44" />
      </g>
    ) : (
      <g fill={NAVY}>
        <ellipse cx={38} cy={44} rx={5} ry={6.5} />
        <ellipse cx={62} cy={44} rx={5} ry={6.5} />
        <circle cx={39.6} cy={41.8} r={1.6} fill="#fff" />
        <circle cx={63.6} cy={41.8} r={1.6} fill="#fff" />
      </g>
    );
  const mouth =
    face === "grin" ? (
      <path d="M33 58 Q50 78 67 58 Q50 62 33 58Z" fill={NAVY} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
    ) : face === "smile" ? (
      <path d="M36 60 Q50 71 64 60" fill="none" stroke={NAVY} strokeWidth={4.5} strokeLinecap="round" />
    ) : face === "flat" ? (
      <path d="M39 64 L61 64" fill="none" stroke={NAVY} strokeWidth={4.5} strokeLinecap="round" />
    ) : face === "frown" ? (
      <path d="M38 68 Q50 59 62 68" fill="none" stroke={NAVY} strokeWidth={4.5} strokeLinecap="round" />
    ) : (
      <path d="M36 71 Q50 56 64 71" fill="none" stroke={NAVY} strokeWidth={4.5} strokeLinecap="round" />
    );
  return (
    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden viewBox="0 0 100 100" className={className}>
      <circle cx={50} cy={53} r={42} fill={ORANGE_DEEP} />
      <circle cx={50} cy={49} r={42} fill={ORANGE} />
      <circle cx={50} cy={49} r={34} fill="none" stroke={ORANGE_LIGHT} strokeWidth={2.5} strokeDasharray="1 6.5" strokeLinecap="round" opacity={0.8} />
      {ear && <path d="M84 30 Q96 18 88 6" fill="none" stroke={ORANGE} strokeWidth={6} strokeLinecap="round" />}
      {face === "grin" && (
        <g fill="#FDBA74" opacity={0.85}>
          <circle cx={26} cy={58} r={6} />
          <circle cx={74} cy={58} r={6} />
        </g>
      )}
      {eyes}
      {mouth}
    </svg>
  );
}

const PIECES = [
  { left: "6%", delay: "0s", size: 9, color: "#FB923C", turn: 40 },
  { left: "15%", delay: "0.5s", size: 7, color: "#FDBA74", turn: -30 },
  { left: "26%", delay: "0.2s", size: 10, color: "#C2410C", turn: 60 },
  { left: "37%", delay: "0.8s", size: 7, color: "#F1F5F9", turn: -50 },
  { left: "48%", delay: "0.1s", size: 9, color: "#FB923C", turn: 20 },
  { left: "58%", delay: "0.6s", size: 7, color: "#94A3B8", turn: -70 },
  { left: "69%", delay: "0.3s", size: 10, color: "#FDBA74", turn: 45 },
  { left: "79%", delay: "0.9s", size: 7, color: "#F1F5F9", turn: -25 },
  { left: "88%", delay: "0.4s", size: 9, color: "#C2410C", turn: 55 },
  { left: "95%", delay: "0.7s", size: 7, color: "#FB923C", turn: -45 },
];

/** A few seconds of confetti once, behind everything. It is decoration only, and does not move at all when the phone asks for less motion. */
export function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden">
      <style>{`
        @keyframes pp-confetti-fall { from { transform: translateY(-24px) rotate(0deg); opacity: 1; } to { transform: translateY(70vh) rotate(var(--turn)); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .pp-confetti-piece { display: none; } }
      `}</style>
      {PIECES.map((p, i) => (
        <span
          key={i}
          className="pp-confetti-piece absolute top-0 block rounded-[2px]"
          style={{ left: p.left, width: p.size, height: p.size * 1.6, background: p.color, ["--turn" as string]: `${p.turn * 6}deg`, animation: `pp-confetti-fall 2.8s ${p.delay} ease-in both` }}
        />
      ))}
    </div>
  );
}
