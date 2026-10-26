import type { PasskeyCopy } from "@/lib/messages/passkey-copy";
import type { PasskeyInfo } from "@/lib/queries/passkeys";

/** "21 Oct 2026", or nothing when the service did not say. */
export function addedOn(createdAt: string | null | undefined): string | null {
  if (!createdAt) return null;
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

/** What one saved sign-in shows: its name, and a line about when it was added. */
export function describePasskey(p: Pick<PasskeyInfo, "name" | "backedUp" | "createdAt">, passkeyCopy: Pick<PasskeyCopy, "addedOn" | "worksElsewhere" | "defaultName">): { title: string; detail: string } {
  const when = addedOn(p.createdAt);
  const parts = [when ? passkeyCopy.addedOn(when) : null, p.backedUp ? passkeyCopy.worksElsewhere : null].filter((x): x is string => !!x);
  return { title: p.name?.trim() || passkeyCopy.defaultName, detail: parts.join(" · ") };
}
