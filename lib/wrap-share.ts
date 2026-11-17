/**
 * Sharing a wrap. Only counts ever leave the phone (days logged, a streak, milestones): never an amount, a category or a name. A
 * link carries `?ref=wrap`, so people who sign up from it show as "wrap" in the owner's dashboard.
 */

/** The link a friend opens. `origin` is this site's own address. */
export const shareUrl = (origin: string, token: string): string => `${origin.replace(/\/$/, "")}/w/${token}?ref=wrap`;

/** The tall picture for WhatsApp Status (same-origin path). */
export const statusImagePath = (token: string): string => `/w/${token}/status`;

/** The counts line, then the invitation to the friend, as one message. */
export const shareMessage = (counts: string, invite: string): string => `${counts} ${invite}`.trim();

type Nav = {
  share?: (data: { files?: File[]; text?: string }) => Promise<void>;
  canShare?: (data: { files?: File[] }) => boolean;
};

/**
 * Hands a picture to the phone's share sheet (where WhatsApp offers "Status"), or saves it when the browser cannot share files
 * (a computer). Closing the share sheet is not a problem: it just says "cancelled".
 */
export async function shareOrSavePicture(file: File, text: string, nav: Nav, save: (file: File) => void): Promise<"shared" | "saved" | "cancelled"> {
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], text });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled";
      // the share sheet refused for some other reason: fall through to saving it
    }
  }
  save(file);
  return "saved";
}

/** Saves a file by clicking a hidden link. Browser only. */
export function saveFile(file: File): void {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
