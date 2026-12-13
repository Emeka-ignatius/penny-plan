import { Penny } from "@/app/app/wrap/wrap-art";

const NAVY = "#0F172A";
const ORANGE = "#FB923C";
const GREEN = "#15803D";
const FONT = { fontFamily: "var(--font-display), Inter, system-ui, sans-serif" } as const;

/**
 * The picture on the "Business mode" announcement: a WhatsApp-style line ("b sold 5 packs 12500"), a "Profit today" card with a small
 * bar chart, a stack of coins, and Penny cheering with a tick. Plain SVG (no image to download on a slow connection). The amounts are
 * only an example, so the whole picture is hidden from screen readers; the words beside it carry the meaning.
 */
export function BusinessArt({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden viewBox="0 0 360 290" className={className}>
      <circle cx={190} cy={150} r={122} fill="#14233F" />
      <circle cx={190} cy={150} r={86} fill="none" stroke="#1B2E52" strokeWidth={2} />
      <path d="M50 70 Q50 82 38 82 Q50 82 50 94 Q50 82 62 82 Q50 82 50 70Z" fill={ORANGE} />
      <circle cx={318} cy={150} r={4} fill="#B8742F" />

      {/* the message: how a sale is texted */}
      <g transform="rotate(-8 220 70)">
        <rect x={130} y={34} width={176} height={64} rx={14} fill="#94A3B8" opacity={0.55} transform="translate(8 8)" />
        <rect x={130} y={34} width={176} height={64} rx={14} fill="#DCF8C6" />
        <text x={148} y={60} fontSize={15} fontWeight={700} fill={NAVY} style={FONT}>
          b sold 5 packs
        </text>
        <text x={148} y={82} fontSize={15} fontWeight={700} fill={NAVY} style={FONT}>
          12500
        </text>
      </g>

      {/* profit today */}
      <g transform="rotate(-5 160 175)">
        <rect x={48} y={116} width={208} height={116} rx={14} fill="#94A3B8" opacity={0.55} transform="translate(8 8)" />
        <rect x={48} y={116} width={208} height={116} rx={14} fill="#fff" />
        <text x={66} y={142} fontSize={11} fontWeight={800} letterSpacing={1.4} fill="#64748B" style={FONT}>
          PROFIT TODAY
        </text>
        <text x={66} y={178} fontSize={32} fontWeight={800} fill={GREEN} style={FONT}>
          ₦18,000
        </text>
        <text x={68} y={202} fontSize={12} fill="#64748B" style={FONT}>
          from ₦45,000 sold
        </text>
        {[10, 16, 8, 20, 14, 28].map((h, i) => (
          <rect key={i} x={150 + i * 16} y={222 - h} width={10} height={h} rx={2} fill={i === 5 ? "#C2410C" : "#CBD5E1"} />
        ))}
      </g>

      {/* a stack of coins */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx={58} cy={272 - i * 9 + 7} rx={32} ry={9} fill="#9A3412" />
          <ellipse cx={58} cy={272 - i * 9} rx={32} ry={9} fill={ORANGE} stroke="#B83B0B" strokeWidth={2} />
        </g>
      ))}

      {/* Penny, cheering, with a tick */}
      <Penny x={238} y={118} width={118} height={136} right="up" />
      <circle cx={342} cy={128} r={13} fill="#fff" />
      <path d="M335 128 L340 133 L349 122" fill="none" stroke="#C2410C" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
