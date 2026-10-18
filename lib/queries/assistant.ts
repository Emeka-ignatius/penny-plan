import { api, unwrap } from "@/lib/query/api";

/**
 * POST /v1/assistant/ask: a question about the person's own numbers, answered by the AI helper through query tools.
 * Needs the person's agreement to AI processing and has a daily limit. The question is sent with names, numbers and
 * contact details removed by the API; the entries themselves are never sent.
 */
export const askAssistant = (question: string) => unwrap(api.POST("/v1/assistant/ask", { body: { question } }));
