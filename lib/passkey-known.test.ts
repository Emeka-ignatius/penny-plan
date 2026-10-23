import { describe, expect, it } from "vitest";
import { forgetPasskey, knowsPasskey, rememberPasskey } from "./passkey-known";

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};

describe("passkey-known", () => {
  it("is false until a passkey is saved or used on this browser", () => {
    expect(knowsPasskey(memory())).toBe(false);
  });

  it("remembers, then forgets", () => {
    const store = memory();
    rememberPasskey(store);
    expect(knowsPasskey(store)).toBe(true);
    forgetPasskey(store);
    expect(knowsPasskey(store)).toBe(false);
  });

  it("never throws when storage is blocked", () => {
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(knowsPasskey(blocked)).toBe(false);
    expect(() => rememberPasskey(blocked)).not.toThrow();
    expect(() => forgetPasskey(blocked)).not.toThrow();
  });
});
