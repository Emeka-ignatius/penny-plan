import { api, unwrap } from "@/lib/query/api";

/**
 * GET /v1/debts: every debt that is not deleted, with its "borrowed more" rows and the totals worked out on the server. Used only to
 * fill a new phone or pick up a change from another one: the screens read the phone's own copy (`lib/offline-sync/debts.ts`), so they
 * work with no signal. Writes never go through here; they are queued and sent by the sync (`POST /v1/debts/sync`).
 */
export const fetchDebts = () => unwrap(api.GET("/v1/debts"));
