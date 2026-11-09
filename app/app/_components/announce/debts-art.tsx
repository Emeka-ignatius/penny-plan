import { Penny } from "@/app/app/wrap/wrap-art";

const NAVY = "#0F172A";
const ORANGE = "#FB923C";
const FONT = { fontFamily: "var(--font-display), Inter, system-ui, sans-serif" } as const;

/**
 * The picture on the "Clear my debts" announcement: three debt cards, one nearly half paid, one cleared, and Penny cheering.
 * Plain SVG (a few hundred bytes of markup, no image to download on a slow connection). The names and amounts are only an
 * example, so the whole picture is hidden from screen readers; the words beside it carry the meaning.
 */
export function DebtsArt({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden viewBox="0 0 360 290" className={className}>
      <circle cx={190} cy={150} r={122} fill="#14233F" />
      <circle cx={190} cy={150} r={86} fill="none" stroke="#1B2E52" strokeWidth={2} />
      <path d="M50 70 Q50 82 38 82 Q50 82 50 94 Q50 82 62 82 Q50 82 50 70Z" fill={ORANGE} />
      <circle cx={318} cy={78} r={4} fill="#B8742F" />

      {/* back card: Mama Nkechi */}
      <g transform="rotate(-9 200 110)">
        <rect x={118} y={52} width={168} height={92} rx={14} fill="#94A3B8" opacity={0.55} transform="translate(8 8)" />
        <rect x={118} y={52} width={168} height={92} rx={14} fill="#E2E8F0" />
        <text x={134} y={80} fontSize={14} fontWeight={700} fill={NAVY} style={FONT}>
          Mama Nkechi
        </text>
        <text x={134} y={106} fontSize={20} fontWeight={800} fill={NAVY} style={FONT}>
          ₦120,000
        </text>
      </g>

      {/* middle card: Ada, cleared */}
      <g transform="rotate(-4 170 150)">
        <rect x={88} y={98} width={176} height={92} rx={14} fill="#94A3B8" opacity={0.55} transform="translate(8 8)" />
        <rect x={88} y={98} width={176} height={92} rx={14} fill="#F1F5F9" />
        <text x={104} y={126} fontSize={14} fontWeight={700} fill={NAVY} style={FONT}>
          Ada
        </text>
        <text x={104} y={152} fontSize={18} fontWeight={800} fill={NAVY} style={FONT}>
          Cleared
        </text>
        <circle cx={240} cy={118} r={16} fill={ORANGE} stroke="#fff" strokeWidth={3} />
        <path d="M232 118 L238 124 L249 112" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* front card: Tunde, part paid */}
      <g transform="rotate(-7 160 215)">
        <rect x={56} y={158} width={196} height={104} rx={14} fill="#94A3B8" opacity={0.55} transform="translate(8 8)" />
        <rect x={56} y={158} width={196} height={104} rx={14} fill="#fff" />
        <text x={74} y={184} fontSize={14} fontWeight={700} fill={NAVY} style={FONT}>
          Tunde
        </text>
        <text x={74} y={214} fontSize={24} fontWeight={800} fill={NAVY} style={FONT}>
          ₦30,000 left
        </text>
        <text x={78} y={234} fontSize={12} fill="#64748B" style={FONT}>
          of ₦50,000
        </text>
        <rect x={74} y={242} width={160} height={8} rx={4} fill="#E2E8F0" />
        <rect x={74} y={242} width={64} height={8} rx={4} fill={ORANGE} />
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
