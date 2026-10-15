import createClient from "openapi-fetch";
import type { paths } from "./schema";

/**
 * The only way the web app talks to the API. Types come from the generated
 * `schema.d.ts`; never hand-write request or response types (see CLAUDE.md here).
 */
export function createApiClient(baseUrl = process.env.NEXT_PUBLIC_API_URL) {
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not set. Point it at the running API, e.g. http://localhost:3000");
  }
  return createClient<paths>({ baseUrl });
}

export type { paths } from "./schema";
