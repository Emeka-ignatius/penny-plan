/**
 * A receipt photo is shrunk on the phone before it is sent: less data to pay for, a faster read, and under the size the
 * server accepts. Phones take 3 to 12 MB photos; a receipt stays perfectly readable at a long side of 1600 pixels.
 */
export const MAX_SIDE = 1600;
export const JPEG_QUALITY = 0.8;
/** The server refuses anything bigger than 3 MB; stay clear of it. */
export const MAX_UPLOAD_BYTES = 2_800_000;

/** The size a photo should be drawn at: the same shape, with the long side no longer than `max`, and never made bigger. */
export function fitWithin(width: number, height: number, max: number = MAX_SIDE): { width: number; height: number } {
  if (!(width > 0) || !(height > 0)) return { width: 0, height: 0 };
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Is this a kind of picture the server accepts as it is? (HEIC from an iPhone is not: it must be redrawn.) */
export const isAcceptedType = (type: string): boolean => /^image\/(jpeg|png|webp)$/.test(type);

export class PhotoError extends Error {
  constructor(readonly kind: "not-a-photo" | "too-big") {
    super(kind);
    this.name = "PhotoError";
  }
}

/**
 * The photo to send: drawn smaller and saved as a JPEG. If this phone cannot draw it (very old browsers) and the file is
 * already a small, accepted kind, it is sent as it is; otherwise the person is told in plain words (see PhotoError).
 */
/** The server takes a PDF up to 2 MB as it is: its words are read, so there is nothing to shrink. */
export const MAX_PDF_BYTES = 2_000_000;

export async function preparePhoto(file: File): Promise<Blob> {
  if (file.type === "application/pdf") {
    if (file.size > MAX_PDF_BYTES) throw new PhotoError("too-big");
    return file;
  }
  if (!file.type.startsWith("image/")) throw new PhotoError("not-a-photo");
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    if (!blob) throw new Error("no blob");
    if (blob.size > MAX_UPLOAD_BYTES) throw new PhotoError("too-big");
    return blob;
  } catch (error) {
    if (error instanceof PhotoError) throw error;
    // This phone could not redraw it. Send the original only if the server would take it as it is.
    if (isAcceptedType(file.type) && file.size <= MAX_UPLOAD_BYTES) return file;
    throw new PhotoError(file.size > MAX_UPLOAD_BYTES ? "too-big" : "not-a-photo");
  }
}
