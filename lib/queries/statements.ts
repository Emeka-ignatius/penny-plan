import type { components } from "@/lib/api/schema";
import { api, unwrap } from "@/lib/query/api";

export type StatementRequest = components["schemas"]["StatementRequestBody"];

/** POST /v1/statements: a PDF of the person's spending for a period, emailed to the address on their account. */
export const requestStatement = (body: StatementRequest) => unwrap(api.POST("/v1/statements", { body }));
