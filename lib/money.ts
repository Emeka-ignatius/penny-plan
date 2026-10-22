/**
 * Money, the way people say it. The app stores and sends WHOLE KOBO, but nobody should ever see or type a kobo
 * figure: people write naira ("1500", "1,500", "1.5k", "₦1,500") and read naira. All conversion lives here.
 */
const MAX_KOBO = 2_000_000_000;

/** 150000 -> "₦1,500". Shows kobo only when there are some: 150050 -> "₦1,500.50". */
export function formatNaira(kobo: number): string {
  const sign = kobo < 0 ? "-" : "";
  const abs = Math.abs(Math.round(kobo));
  const whole = Math.floor(abs / 100);
  const rest = abs % 100;
  const grouped = whole.toLocaleString("en-NG");
  return `${sign}₦${grouped}${rest ? `.${String(rest).padStart(2, "0")}` : ""}`;
}

/** A short form for tight spaces (charts, tiles): 1500000 -> "₦15k", 250000000 -> "₦2.5m". */
export function formatNairaShort(kobo: number): string {
  const naira = Math.abs(kobo) / 100;
  const sign = kobo < 0 ? "-" : "";
  if (naira >= 1_000_000) return `${sign}₦${trim(naira / 1_000_000)}m`;
  if (naira >= 10_000) return `${sign}₦${trim(naira / 1_000)}k`;
  return `${sign}${formatNaira(Math.abs(kobo))}`;
}
const trim = (n: number) => String(Math.round(n * 10) / 10).replace(/\.0$/, "");

export type ParsedAmount = { ok: true; kobo: number } | { ok: false; reason: "empty" | "unreadable" | "zero" | "too-big" };

/**
 * Reads what a person typed into an amount box: "1500", "1,500", "₦1,500", "1.5k", "2.5m", "1500.50".
 * Never throws; says WHY it could not read it so the screen can respond kindly.
 */
export function parseNairaInput(input: string): ParsedAmount {
  const text = input
    .trim()
    .toLowerCase()
    .replace(/[₦#]|ngn|naira|\s/g, "")
    .replace(/^n(?=\d)/, ""); // "N1500", a very common way to write naira
  if (!text) return { ok: false, reason: "empty" };
  const m = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?(k|m)?$/.exec(text);
  if (!m) return { ok: false, reason: "unreadable" };

  const whole = Number(m[1].replace(/,/g, ""));
  const fraction = m[2] ? Number(m[2].padEnd(2, "0")) : 0;
  const multiplier = m[3] === "k" ? 1_000 : m[3] === "m" ? 1_000_000 : 1;
  // Whole-number maths: (whole + fraction/100) * multiplier * 100, with no floating point in the middle.
  const kobo = whole * multiplier * 100 + Math.round((fraction * multiplier) );
  if (!Number.isSafeInteger(kobo)) return { ok: false, reason: "too-big" };
  if (kobo <= 0) return { ok: false, reason: "zero" };
  if (kobo > MAX_KOBO) return { ok: false, reason: "too-big" };
  return { ok: true, kobo };
}
