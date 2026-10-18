import type { components } from "@/lib/api/schema";
import { api, apiUpload, unwrap } from "@/lib/query/api";

/** POST /v1/capture/text: turn words like "bus 300 yesterday" into a draft entry. Nothing is saved yet. */
export const readText = (text: string) => unwrap(api.POST("/v1/capture/text", { body: { text } }));

/** POST /v1/capture/{id}/confirm: tell the server which entry a draft became, so the reader learns. Safe to repeat. */
export const confirmCapture = (captureId: string, entryId: string) => unwrap(api.POST("/v1/capture/{id}/confirm", { params: { path: { id: captureId } }, body: { entryId } }));

/**
 * POST /v1/capture/voice: a short recording (about 20 seconds at most) becomes the same draft typed text gives, plus
 * what was heard. Needs the person's agreement to AI processing; the recording is not kept.
 */
export const sendVoice = (audio: Blob, filename = "note.webm") => {
  const form = new FormData();
  form.append("audio", audio, filename);
  return apiUpload<components["schemas"]["CaptureResponse"]>("/v1/capture/voice", form);
};
