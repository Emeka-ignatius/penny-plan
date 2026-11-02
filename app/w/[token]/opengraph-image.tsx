import { ImageResponse } from "next/og";
import { Penny } from "@/app/app/wrap/wrap-art";
import { fetchSharedWrap, sharedWords } from "@/lib/shared-wrap";

export const alt = "A PennyPlan wrap";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture WhatsApp, X and others show beside the link. Counts only; the same words as the page. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const card = await fetchSharedWrap((await params).token);
  const words = card ? sharedWords(card) : null;
  const line = words?.title ?? "A month in PennyPlan";
  const chips = words ? [words.streak, words.milestones].filter((c): c is string => c !== null) : [];

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0E1729", color: "#fff", alignItems: "center", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 40 }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800, marginBottom: 28 }}>
            PennyPlan <span style={{ color: "#FB923C", marginLeft: 12 }}>Wrap</span>
          </div>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 800, lineHeight: 1.05 }}>{line}</div>
          {chips.length > 0 && (
            <div style={{ display: "flex", marginTop: 32 }}>
              {chips.map((c) => (
                <div key={c} style={{ display: "flex", fontSize: 30, fontWeight: 700, background: "rgba(255,255,255,0.14)", borderRadius: 999, padding: "10px 24px", marginRight: 16 }}>
                  {c}
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", width: 380, height: 380, borderRadius: 999, background: "#16233F", alignItems: "center", justifyContent: "center" }}>
          <Penny mood="smile" right="up" width={300} height={345} />
        </div>
      </div>
    ),
    size,
  );
}
