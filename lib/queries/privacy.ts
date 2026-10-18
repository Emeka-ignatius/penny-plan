import { apiDownload } from "@/lib/query/api";

/** GET /v1/me/export?format=csv: the person's entries as a spreadsheet (amounts in naira). */
export const downloadEntriesCsv = () => apiDownload("/v1/me/export?format=csv");
