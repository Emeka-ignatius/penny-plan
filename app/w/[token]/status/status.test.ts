// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const card = vi.hoisted(() => ({ current: null as null | { period: string; daysLogged: number; daysInMonth: number; bestStreak: number; milestones: number } }));
vi.mock("@/lib/shared-wrap", async () => {
  const real = await vi.importActual<typeof import("@/lib/shared-wrap")>("@/lib/shared-wrap");
  return { ...real, fetchSharedWrap: async () => card.current };
});

import { GET } from "./route";

const params = (token = "Zk3l0u2b7X1c9Vq8Hn4T_w") => ({ params: Promise.resolve({ token }) });

beforeEach(() => {
  card.current = { period: "2026-10", daysLogged: 24, daysInMonth: 31, bestStreak: 9, milestones: 1 };
});

describe("the picture made for a Status", () => {
  it("is a tall PNG, 1080 by 1920", async () => {
    const res = await GET(new Request("http://localhost/w/x/status"), params());
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); // a real PNG
    const view = new DataView(bytes.buffer, bytes.byteOffset);
    expect(view.getUint32(16)).toBe(1080); // width, in the PNG header
    expect(view.getUint32(20)).toBe(1920); // height
  }, 30_000);

  it("is never cached, so a link that was stopped stops giving the picture", async () => {
    const res = await GET(new Request("http://localhost/w/x/status"), params());
    expect(res.headers.get("cache-control")).toBe("no-store");
  }, 30_000);

  it("says not found, with no picture, for a link that does not exist or was stopped", async () => {
    card.current = null;
    const res = await GET(new Request("http://localhost/w/x/status"), params());
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).not.toBe("image/png");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});
