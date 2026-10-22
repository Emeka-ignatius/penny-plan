import { PROXY_BASE, createApiClient } from "@/lib/api";

/**
 * THE one door to the API for server data. Features import `api` and `unwrap` from here, wrap each endpoint once in
 * their own `queries.ts` (one hook or function per endpoint), and components use only those hooks.
 *
 *   component  ->  features/<domain>/queries.ts  ->  lib/query/api.ts (this file)  ->  /api/proxy/v1/...  ->  the API
 *
 * `pnpm api:map` lists every API endpoint and which file calls it.
 */
export const api = createApiClient();

/** Everything that can go wrong with a call, in one shape. `friendlyError()` turns it into kind words. */
export class ApiProblem extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;
  /** true when the request never reached the server (no signal) */
  readonly offline: boolean;

  constructor({ status, code, message, details, offline = false }: { status: number; code?: string; message?: string; details?: unknown; offline?: boolean }) {
    super(message ?? (offline ? "offline" : `request failed (${status})`));
    this.name = "ApiProblem";
    this.status = status;
    this.code = code;
    this.details = details;
    this.offline = offline;
  }
}

interface Result<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

/** Turns an openapi-fetch call into the data, or throws an ApiProblem. A lost connection throws an offline one. */
export async function unwrap<T>(request: Promise<Result<T>>): Promise<T> {
  let result: Result<T>;
  try {
    result = await request;
  } catch {
    throw new ApiProblem({ status: 0, offline: true });
  }
  if (result.response.ok) return result.data as T; // 204 has no body: callers of those return void
  const body = (result.error ?? {}) as { code?: string; message?: string; details?: unknown };
  throw new ApiProblem({ status: result.response.status, code: body.code, message: body.message, details: body.details });
}

/**
 * Downloads a file (the CSV export) through the same proxy, with the same error shape as every other call.
 * `path` is an API path such as "/v1/me/export?format=csv".
 */
export async function apiDownload(path: `/v1/${string}`): Promise<{ blob: Blob; filename: string }> {
  let response: Response;
  try {
    response = await fetch(`${PROXY_BASE}${path}`, { cache: "no-store", credentials: "same-origin" });
  } catch {
    throw new ApiProblem({ status: 0, offline: true });
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { code?: string; message?: string; details?: unknown };
    throw new ApiProblem({ status: response.status, code: body.code, message: body.message, details: body.details });
  }
  const named = /filename="?([^";]+)"?/i.exec(response.headers.get("content-disposition") ?? "")?.[1];
  const fallback = path.split("?")[0].split("/").pop() ?? "download";
  return { blob: await response.blob(), filename: named ?? fallback };
}

/**
 * Uploads a form (a voice recording) through the same proxy, with the same error shape as every other call.
 * `path` is an API path such as "/v1/capture/voice"; the response is the JSON the API sends back.
 */
export async function apiUpload<T>(path: `/v1/${string}`, form: FormData): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${PROXY_BASE}${path}`, { method: "POST", body: form, cache: "no-store", credentials: "same-origin" });
  } catch {
    throw new ApiProblem({ status: 0, offline: true });
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { code?: string; message?: string; details?: unknown };
    throw new ApiProblem({ status: response.status, code: body.code, message: body.message, details: body.details });
  }
  return (await response.json()) as T;
}
