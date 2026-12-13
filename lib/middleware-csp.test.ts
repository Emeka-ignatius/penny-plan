import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { middleware } from "../middleware";

const scriptSrc = (nodeEnv: string): string => {
  vi.stubEnv("NODE_ENV", nodeEnv);
  const csp = middleware(new NextRequest("http://localhost:3987/sign-in")).headers.get("content-security-policy") ?? "";
  return csp.split("; ").find((part) => part.startsWith("script-src ")) ?? "";
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("what scripts the Content-Security-Policy lets run", () => {
  it("never allows eval or any inline script in production", () => {
    const policy = scriptSrc("production");
    expect(policy).toContain("'self'");
    expect(policy).not.toContain("unsafe-eval");
    expect(policy).not.toContain("unsafe-inline");
  });

  it("allows eval in development, because `next dev` cannot run a single script without it", () => {
    const policy = scriptSrc("development");
    expect(policy).toContain("'unsafe-eval'");
    expect(policy).not.toContain("unsafe-inline");
  });

  it("stays strict anywhere that is not development", () => {
    expect(scriptSrc("test")).not.toContain("unsafe-eval");
  });
});
