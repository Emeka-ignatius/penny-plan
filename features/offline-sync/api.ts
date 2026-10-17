import { createApiClient } from "@/lib/api";
import type { OutboxError } from "./db";
import type { SendFn, SyncResult } from "./sync";

/**
 * Sends a batch through our own proxy (never straight to the API). A request that never completes (no signal) THROWS,
 * which the engine reads as "offline"; every answer, good or bad, comes back as a status the engine understands.
 */
export const sendViaProxy: SendFn = async (entries) => {
  const api = createApiClient();
  const res = await api.POST("/v1/entries/sync", { body: { entries } });
  if (res.response.ok && res.data) return { status: res.response.status, results: res.data.results as SyncResult[] };
  return { status: res.response.status, error: res.error as OutboxError | undefined };
};
