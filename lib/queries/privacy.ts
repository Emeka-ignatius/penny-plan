import { api, apiDownload, unwrap } from "@/lib/query/api";

/** GET /v1/me/export?format=csv: the person's entries as a spreadsheet (amounts in naira). */
export const downloadEntriesCsv = () => apiDownload("/v1/me/export?format=csv");

/** GET /v1/me/export?format=json: everything PennyPlan holds about the person, to keep. */
export const downloadFullCopy = () => apiDownload("/v1/me/export?format=json");

/** DELETE /v1/me: removes the person and all their data. The API needs the exact phrase, so nothing happens by accident. */
export const deleteMyAccount = (confirmation: string) => unwrap(api.DELETE("/v1/me", { body: { confirmation } }));
