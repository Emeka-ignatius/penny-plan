import type { ReactNode } from "react";
import { spreadTicks } from "./wrap-format";

/**
 * The drawings in the wrap: Penny the coin and the little scenes around her. All plain SVG, all decorative (the words beside them
 * carry the meaning), so every one is hidden from screen readers.
 */

const NAVY = "#0F172A";
const ORANGE = "#FB923C";
const ORANGE_LIGHT = "#FDBA74";
const ORANGE_DEEP = "#C2410C";
const BROWN = "#92400E";
const FONT = { fontFamily: "var(--font-display), Inter, system-ui, sans-serif" } as const;

type Mood = "smile" | "wink" | "wow" | "fierce";
type Arm = "down" | "up";

/** Penny: an orange coin with a face, arms and feet. Drawn in a 200 x 230 box. */
export function Penny({ mood = "smile", left = "down", right = "down", className, ...box }: { mood?: Mood; left?: Arm; right?: Arm; className?: string; x?: number; y?: number; width?: number; height?: number }) {
  const arm = (side: "l" | "r", pose: Arm) => {
    const x = (v: number) => (side === "r" ? v : 200 - v);
    const d = pose === "up" ? `M${x(158)} 108 Q${x(186)} 96 ${x(176)} 62` : `M${x(158)} 118 Q${x(182)} 138 ${x(172)} 164`;
    const hand = pose === "up" ? [x(176), 58] : [x(172), 166];
    return (
      <g key={side}>
        <path d={d} fill="none" stroke={ORANGE_DEEP} strokeWidth={10} strokeLinecap="round" />
        <circle cx={hand[0]} cy={hand[1]} r={8} fill={ORANGE} stroke={ORANGE_DEEP} strokeWidth={3} />
      </g>
    );
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden viewBox="0 0 200 230" className={className} {...box}>
      <ellipse cx={100} cy={206} rx={58} ry={9} fill="#000" opacity={0.2} />
      <ellipse cx={80} cy={190} rx={15} ry={8} fill={BROWN} />
      <ellipse cx={122} cy={190} rx={15} ry={8} fill={BROWN} />
      {arm("l", left)}
      {arm("r", right)}
      <circle cx={100} cy={120} r={64} fill="#B83B0B" />
      <circle cx={100} cy={112} r={64} fill={ORANGE} />
      <circle cx={100} cy={112} r={51} fill="none" stroke={ORANGE_LIGHT} strokeWidth={5} />
      <path d="M62 84 Q72 66 94 62" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.55} />
      <circle cx={66} cy={126} r={8} fill="#E8693A" opacity={0.65} />
      <circle cx={134} cy={126} r={8} fill="#E8693A" opacity={0.65} />
      {mood === "wink" ? (
        <g>
          <path d="M70 108 Q80 98 90 108" fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={120} cy={106} rx={6.5} ry={8.5} fill={NAVY} />
          <circle cx={122} cy={103} r={2.2} fill="#fff" />
        </g>
      ) : (
        <g>
          <ellipse cx={80} cy={106} rx={mood === "wow" ? 8 : 6.5} ry={mood === "wow" ? 10 : 8.5} fill={NAVY} />
          <ellipse cx={120} cy={106} rx={mood === "wow" ? 8 : 6.5} ry={mood === "wow" ? 10 : 8.5} fill={NAVY} />
          <circle cx={82} cy={103} r={2.2} fill="#fff" />
          <circle cx={122} cy={103} r={2.2} fill="#fff" />
        </g>
      )}
      {mood === "fierce" && (
        <g>
          <path d="M66 92 L92 100" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
          <path d="M134 92 L108 100" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      {mood === "wow" ? <ellipse cx={100} cy={136} rx={6} ry={8} fill={NAVY} /> : mood === "fierce" ? <path d="M78 128 Q100 150 122 128 Z" fill={NAVY} /> : <path d="M82 126 Q100 142 118 126" fill="none" stroke={NAVY} strokeWidth={4.5} strokeLinecap="round" />}
    </svg>
  );
}

/** A flat coin seen from the side and a little above, for stacks. */
const Coin = ({ cx, y, rx = 36 }: { cx: number; y: number; rx?: number }) => (
  <g>
    <ellipse cx={cx} cy={y + 7} rx={rx} ry={rx * 0.28} fill="#9A3412" />
    <ellipse cx={cx} cy={y} rx={rx} ry={rx * 0.28} fill={ORANGE} stroke="#B83B0B" strokeWidth={2} />
    <ellipse cx={cx} cy={y} rx={rx * 0.72} ry={rx * 0.19} fill="none" stroke={ORANGE_LIGHT} strokeWidth={2.5} />
  </g>
);

const Stack = ({ cx, base, coins, rx }: { cx: number; base: number; coins: number; rx?: number }) => (
  <g>{Array.from({ length: coins }, (_, i) => <Coin key={i} cx={cx} y={base - i * 8} rx={rx} />)}</g>
);

const Sparkle = ({ x, y, s = 10, fill = ORANGE }: { x: number; y: number; s?: number; fill?: string }) => <path d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`} fill={fill} />;

const Scene = ({ children, viewBox = "0 0 340 320" }: { children: ReactNode; viewBox?: string }) => (
  <svg aria-hidden viewBox={viewBox} className="h-full max-h-[22rem] w-full lg:max-h-[30rem]">
    {children}
  </svg>
);

/** 1. A month calendar with one tick for each day you showed up, and Penny waving. */
export function SceneCalendar({ month, logged, days }: { month: string; logged: number; days: number }) {
  const ticks = spreadTicks(logged, days);
  return (
    <Scene>
      <circle cx={150} cy={170} r={140} fill="rgba(255,255,255,0.06)" />
      {[[40, 70, "#FB923C"], [90, 40, "#F472B6"], [262, 36, "#A78BFA"], [300, 110, "#60A5FA"], [20, 150, "#60A5FA"], [236, 70, "#fff"]].map(([x, y, c], i) => (
        <rect key={i} x={x as number} y={y as number} width={10} height={5} rx={2} fill={c as string} transform={`rotate(${i * 35} ${x} ${y})`} />
      ))}
      <g transform="rotate(-4 200 150)">
        <rect x={104} y={86} width={206} height={188} rx={18} fill="#CBD5E1" transform="translate(8 10)" />
        <rect x={104} y={86} width={206} height={188} rx={18} fill="#F8FAFC" />
        <path d="M104 104 a18 18 0 0 1 18 -18 h170 a18 18 0 0 1 18 18 v22 h-206z" fill={ORANGE_DEEP} />
        <text x={207} y={116} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff" letterSpacing={1.5} style={FONT}>
          {month.toUpperCase()}
        </text>
        {Array.from({ length: days }, (_, i) => {
          const x = 118 + (i % 7) * 26;
          const y = 140 + Math.floor(i / 7) * 26;
          return ticks.has(i) ? (
            <g key={i}>
              <rect x={x} y={y} width={21} height={21} rx={5} fill={ORANGE} />
              <path d={`M${x + 5} ${y + 11} l4 4 l8 -9`} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : (
            <rect key={i} x={x} y={y} width={21} height={21} rx={5} fill="#E2E8F0" />
          );
        })}
      </g>
      <Penny x={168} y={150} width={150} height={172} mood="smile" right="up" />
    </Scene>
  );
}

/** 2. Three stacks of coins, Penny cheering on top of the tallest. */
export function SceneSpent() {
  return (
    <Scene>
      <ellipse cx={170} cy={292} rx={150} ry={20} fill="#FDBA74" opacity={0.7} />
      <Stack cx={60} base={286} coins={5} rx={38} />
      <Stack cx={282} base={286} coins={6} rx={38} />
      <Stack cx={170} base={286} coins={11} rx={44} />
      <g transform="translate(40 40) rotate(-18 40 40)">
        <Coin cx={40} y={40} rx={36} />
      </g>
      <Penny x={100} y={20} width={140} height={160} mood="smile" left="up" right="up" />
      <Sparkle x={290} y={70} s={12} />
      <Sparkle x={60} y={150} s={9} fill={ORANGE_DEEP} />
      <circle cx={282} cy={140} r={4} fill={ORANGE_DEEP} />
    </Scene>
  );
}

const BAR_COLORS = [
  { front: "#FB923C", side: "#C2410C", top: "#FDBA74" },
  { front: "#BE185D", side: "#831843", top: "#F472B6" },
  { front: "#7C3AED", side: "#5B21B6", top: "#A78BFA" },
] as const;
export const BAR_DOTS = [ORANGE, "#F472B6", "#A78BFA"] as const;

/** 3. Up to three 3D bars, tallest for the biggest spend, with Penny beside them. */
export function SceneBars({ shares }: { shares: number[] }) {
  const max = Math.max(...shares, 1);
  return (
    <Scene>
      <ellipse cx={150} cy={290} rx={140} ry={16} fill="#0B1424" opacity={0.8} />
      {shares.slice(0, 3).map((v, i) => {
        const h = 90 + Math.round((150 * v) / max);
        const x = 22 + i * 84;
        const y = 282 - h;
        const c = BAR_COLORS[i];
        return (
          <g key={i}>
            <rect x={x} y={y} width={62} height={h} rx={5} fill={c.front} />
            <path d={`M${x + 62} ${y} l16 -12 v${h} l-16 12z`} fill={c.side} />
            <path d={`M${x} ${y} l16 -12 h62 l-16 12z`} fill={c.top} />
            <text x={x + 31} y={y + 40} textAnchor="middle" fontSize={26} fontWeight={800} fill="#fff" style={FONT}>
              {i + 1}
            </text>
          </g>
        );
      })}
      <Penny x={206} y={120} width={128} height={148} mood="smile" left="up" />
      <Sparkle x={36} y={40} s={11} />
      <circle cx={300} cy={70} r={4} fill={ORANGE} />
    </Scene>
  );
}

/** 4. The biggest day: a big calendar page and a surprised Penny, with receipts drifting by. */
export function SceneBigDay({ weekday, day, month }: { weekday: string; day: number; month: string }) {
  const receipt = (x: number, y: number, r: number) => (
    <g transform={`rotate(${r} ${x} ${y})`}>
      <path d={`M${x} ${y} h44 v60 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5z`} fill="#F8FAFC" />
      {[14, 24, 34].map((o) => (
        <rect key={o} x={x + 8} y={y + o} width={28} height={4} rx={2} fill="#CBD5E1" />
      ))}
    </g>
  );
  return (
    <Scene>
      <circle cx={190} cy={150} r={130} fill="rgba(0,0,0,0.13)" />
      {receipt(16, 30, -8)}
      {receipt(290, 70, 10)}
      {receipt(272, 220, -6)}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={30 + i * 6} y={110 + i * 12} width={46 - i * 8} height={4} rx={2} fill="#FDBA74" />
      ))}
      <g transform="rotate(-3 190 150)">
        <rect x={102} y={44} width={186} height={206} rx={20} fill="#F8FAFC" />
        <path d="M102 64 a20 20 0 0 1 20 -20 h146 a20 20 0 0 1 20 20 v34 h-186z" fill={NAVY} />
        <rect x={134} y={30} width={14} height={34} rx={7} fill="#FDBA74" />
        <rect x={242} y={30} width={14} height={34} rx={7} fill="#FDBA74" />
        <text x={195} y={86} textAnchor="middle" fontSize={17} fontWeight={800} fill={ORANGE} letterSpacing={2} style={FONT}>
          {weekday.toUpperCase()}
        </text>
        <text x={195} y={188} textAnchor="middle" fontSize={84} fontWeight={800} fill={NAVY} style={FONT}>
          {day}
        </text>
        <text x={195} y={226} textAnchor="middle" fontSize={16} fontWeight={800} fill={ORANGE_DEEP} letterSpacing={1.5} style={FONT}>
          {month.toUpperCase()}
        </text>
      </g>
      <Penny x={14} y={150} width={132} height={152} mood="wow" left="up" right="up" />
    </Scene>
  );
}

/** 5. A tall stack of coins, one for each day of the best streak, with Penny on top and a label beside it. */
export function SceneStreak({ days, label }: { days: number; label: string }) {
  const coins = Math.max(1, Math.min(days, 16));
  const top = 300 - coins * 9;
  return (
    <Scene viewBox="0 0 340 340">
      <circle cx={170} cy={170} r={145} fill="rgba(255,255,255,0.05)" />
      <ellipse cx={170} cy={320} rx={125} ry={16} fill="#0B1424" opacity={0.7} />
      <Stack cx={170} base={304} coins={coins} rx={56} />
      <Penny x={105} y={Math.max(0, top - 140)} width={130} height={150} mood="fierce" left="up" right="up" />
      <path d={`M226 ${top + 60} L252 ${top + 66}`} stroke="#94A3B8" strokeWidth={2} strokeDasharray="3 4" />
      <g transform={`rotate(-5 290 ${top + 74})`}>
        <rect x={236} y={top + 52} width={92} height={44} rx={14} fill="#fff" />
        <text x={282} y={top + 81} textAnchor="middle" fontSize={20} fontWeight={800} fill={NAVY} style={FONT}>
          {label}
        </text>
      </g>
      <Sparkle x={300} y={50} s={11} />
      <Sparkle x={40} y={80} s={9} />
    </Scene>
  );
}

/** 6. A light bulb with a face, and Penny pointing at it. */
export function SceneBulb({ hopeful }: { hopeful: boolean }) {
  return (
    <Scene viewBox="0 0 340 340">
      <circle cx={190} cy={150} r={140} fill="#FFEDD5" />
      {[[190, 20, 190, 52], [96, 56, 118, 80], [284, 56, 262, 80], [64, 130, 98, 134], [316, 130, 282, 134]].map(([a, b, c, d], i) => (
        <path key={i} d={`M${a} ${b} L${c} ${d}`} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
      ))}
      <circle cx={190} cy={140} r={84} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={9} />
      <path d="M142 100 Q150 78 172 72" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={168} cy={128} rx={6} ry={9} fill={NAVY} />
      <ellipse cx={212} cy={128} rx={6} ry={9} fill={NAVY} />
      <path d={hopeful ? "M172 156 Q190 172 208 156" : "M174 164 Q190 150 206 164"} fill="none" stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" />
      <path d="M166 214 h48 l-4 22 h-40z" fill="#94A3B8" />
      <rect x={160} y={236} width={60} height={12} rx={4} fill="#64748B" />
      <rect x={164} y={248} width={52} height={12} rx={4} fill="#94A3B8" />
      <rect x={172} y={260} width={36} height={14} rx={6} fill="#475569" />
      <Penny x={20} y={170} width={130} height={150} mood="smile" right="up" />
      <ellipse cx={100} cy={320} rx={60} ry={9} fill="#000" opacity={0.08} />
    </Scene>
  );
}

/** 7. A fresh page: next month's calendar, Penny winking beside it, and a little confetti. */
export function SceneFresh({ month, note }: { month: string; note: string }) {
  const confetti: [number, number, string, number][] = [[36, 50, "#FB923C", 30], [92, 24, "#F472B6", 10], [250, 14, "#fff", 0], [290, 54, "#A78BFA", 50], [18, 130, "#60A5FA", 20], [312, 150, "#FB923C", 40]];
  return (
    <Scene>
      <circle cx={150} cy={170} r={140} fill="#16233F" />
      {confetti.map(([x, y, c, r], i) => (
        <rect key={i} x={x} y={y} width={11} height={5} rx={2} fill={c} transform={`rotate(${r} ${x} ${y})`} />
      ))}
      <g transform="rotate(6 250 150)">
        <rect x={170} y={70} width={150} height={150} rx={16} fill="#334155" transform="translate(8 10)" />
        <rect x={170} y={70} width={150} height={150} rx={16} fill="#fff" />
        <path d="M170 86 a16 16 0 0 1 16 -16 h118 a16 16 0 0 1 16 16 v30 h-150z" fill={ORANGE_DEEP} />
        <text x={245} y={103} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fff" letterSpacing={2} style={FONT}>
          {month.toUpperCase()}
        </text>
        <text x={245} y={178} textAnchor="middle" fontSize={64} fontWeight={800} fill={NAVY} style={FONT}>
          1
        </text>
        <text x={245} y={204} textAnchor="middle" fontSize={13} fontWeight={600} fill="#64748B" style={FONT}>
          {note}
        </text>
      </g>
      <Penny x={14} y={80} width={190} height={218} mood="wink" right="up" />
    </Scene>
  );
}
