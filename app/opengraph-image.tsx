import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = "PennyPlan: the money diary app that listens";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture WhatsApp, X, Facebook and LinkedIn show beside a PennyPlan link. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", background: "#0E1729", color: "#fff", padding: 80 }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800, color: "#FB923C", marginBottom: 28 }}>{SITE_NAME}</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>Where did all my money go?</div>
        <div style={{ display: "flex", fontSize: 36, color: "#CBD5E1", marginTop: 32 }}>Type it, say it in Pidgin, or forward your bank alert.</div>
        <div style={{ display: "flex", fontSize: 28, color: "#94A3B8", marginTop: 40 }}>Free · Works offline · We never hold your money</div>
      </div>
    ),
    size,
  );
}
