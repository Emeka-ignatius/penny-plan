import { ImageResponse } from "next/og";
import { Penny } from "@/app/app/wrap/wrap-art";
import { homeCopyEnglish } from "@/lib/messages/copy";
import { fetchSharedWrap, statusWords } from "@/lib/shared-wrap";
import { siteUrl } from "@/lib/site";

/** The size WhatsApp Status, Instagram and TikTok stories use. */
const SIZE = { width: 1080, height: 1920 };

/**
 * A tall picture of a shared wrap, made to be posted to a Status. Counts only (days, a streak, milestones): no amounts, no
 * categories, no name. It is made from the same secret link as the page, and is never cached, so a link that has been stopped
 * stops giving the picture too.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const card = await fetchSharedWrap((await params).token);
  if (!card) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  const words = statusWords(card);
  const chips = [words.streak, words.milestones].filter((c): c is string => c !== null);
  const address = siteUrl().host.replace(/^www\./, "");

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#0E1729", color: "#fff", padding: "120px 80px", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 56, fontWeight: 800 }}>
          PennyPlan <span style={{ color: "#FB923C", marginLeft: 16 }}>Wrap</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "flex", width: 560, height: 560, borderRadius: 999, background: "#16233F", alignItems: "center", justifyContent: "center" }}>
            <Penny mood="smile" right="up" width={440} height={506} />
          </div>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 800, lineHeight: 1.05, marginTop: 72 }}>{words.line}</div>
          {chips.length > 0 && (
            <div style={{ display: "flex", marginTop: 48 }}>
              {chips.map((c) => (
                <div key={c} style={{ display: "flex", fontSize: 44, fontWeight: 700, background: "rgba(255,255,255,0.14)", borderRadius: 999, padding: "16px 36px", margin: "0 8px" }}>
                  {c}
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "flex", fontSize: 48, color: "#B4BFD3", lineHeight: 1.25 }}>{homeCopyEnglish.wrapInvite}</div>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 800, color: "#FB923C", marginTop: 28 }}>{address}</div>
        </div>
      </div>
    ),
    { ...SIZE, headers: { "cache-control": "no-store" } },
  );
}
