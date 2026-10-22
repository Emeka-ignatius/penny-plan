import { api, unwrap } from "@/lib/query/api";

/** POST /v1/push/subscribe: tell the API how to reach this phone. Safe to repeat (the same phone is simply updated). */
export const savePushSubscription = (body: { endpoint: string; keys: { p256dh: string; auth: string } }) => unwrap(api.POST("/v1/push/subscribe", { body }));

/** DELETE /v1/push/subscribe: stop sending to this phone. Safe to repeat. */
export const removePushSubscription = (endpoint: string) => unwrap(api.DELETE("/v1/push/subscribe", { body: { endpoint } }));
