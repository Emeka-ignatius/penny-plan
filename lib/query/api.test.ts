import { describe, expect, it } from "vitest";
import { friendlyError } from "@/lib/messages/messages";
import { ApiProblem, unwrap } from "./api";

const response = (status: number) => ({ ok: status >= 200 && status < 300, status }) as Response;

describe("unwrap", () => {
  it("returns the data of a good call", async () => {
    expect(await unwrap(Promise.resolve({ data: { id: "x" }, response: response(200) }))).toEqual({ id: "x" });
  });

  it("lets an empty 204 through", async () => {
    expect(await unwrap(Promise.resolve({ response: response(204) }))).toBeUndefined();
  });

  it("turns an API error into an ApiProblem carrying its code and words", async () => {
    const call = unwrap(Promise.resolve({ error: { code: "BAD_REQUEST", message: "x", details: ["amountKobo: must be greater than zero"] }, response: response(400) }));
    await expect(call).rejects.toMatchObject({ name: "ApiProblem", status: 400, code: "BAD_REQUEST", details: ["amountKobo: must be greater than zero"] });
  });

  it("turns a lost connection into an offline ApiProblem", async () => {
    await expect(unwrap(Promise.reject(new TypeError("fetch failed")))).rejects.toMatchObject({ offline: true, status: 0 });
  });

  it("copes with an error body it does not recognise", async () => {
    await expect(unwrap(Promise.resolve({ response: response(502) }))).rejects.toMatchObject({ status: 502 });
  });
});

describe("ApiProblem feeds the kind-words catalogue directly", () => {
  it("offline reads as calm, and a sign-in problem offers the button", () => {
    expect(friendlyError(new ApiProblem({ status: 0, offline: true })).title).toBe("No connection right now");
    expect(friendlyError(new ApiProblem({ status: 401, code: "SESSION_EXPIRED" })).next).toBe("sign-in");
  });
});

describe("apiDownload", () => {
  const original = globalThis.fetch;
  const fileResponse = (init: { status?: number; body?: string; headers?: Record<string, string> }) => new Response(init.body ?? "", { status: init.status ?? 200, headers: init.headers });
  const stub = (fn: () => Promise<Response>) => ((globalThis as { fetch: unknown }).fetch = fn);
  const restore = () => ((globalThis as { fetch: unknown }).fetch = original);

  it("returns the file and the name the server gave it", async () => {
    stub(async () => fileResponse({ body: "a,b\n1,2", headers: { "content-disposition": 'attachment; filename="pennyplan-entries.csv"' } }));
    const { apiDownload } = await import("./api");
    const file = await apiDownload("/v1/me/export?format=csv");
    expect(file.filename).toBe("pennyplan-entries.csv");
    expect(await file.blob.text()).toBe("a,b\n1,2");
    restore();
  });

  it("falls back to the last part of the path when no name is given", async () => {
    stub(async () => fileResponse({ body: "x" }));
    const { apiDownload } = await import("./api");
    expect((await apiDownload("/v1/me/export?format=csv")).filename).toBe("export");
    restore();
  });

  it("turns a refusal into an ApiProblem and a lost connection into an offline one", async () => {
    const { apiDownload } = await import("./api");
    stub(async () => fileResponse({ status: 401, body: JSON.stringify({ code: "SESSION_EXPIRED", message: "x" }) }));
    await expect(apiDownload("/v1/me/export")).rejects.toMatchObject({ status: 401, code: "SESSION_EXPIRED" });
    stub(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(apiDownload("/v1/me/export")).rejects.toMatchObject({ offline: true });
    restore();
  });
});
