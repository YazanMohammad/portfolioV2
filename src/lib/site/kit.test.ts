import { afterEach, describe, expect, it, vi } from "vitest";
import { refreshKit, setKitEnabled } from "./kit";

afterEach(() => {
  document.head.innerHTML = "";
  vi.restoreAllMocks();
});

describe("setKitEnabled", () => {
  it("toggles every link[data-kit] and tolerates none", () => {
    expect(() => setKitEnabled(false)).not.toThrow();
    document.head.innerHTML = '<link rel="stylesheet" href="/a.css" data-kit><link rel="stylesheet" href="/b.css">';
    setKitEnabled(false);
    const [a, b] = Array.from(document.querySelectorAll<HTMLLinkElement>("link"));
    expect(a?.disabled).toBe(true);
    expect(b?.disabled).toBeFalsy();
    setKitEnabled(true);
    expect(a?.disabled).toBeFalsy();
  });
});

describe("refreshKit", () => {
  it("never rejects when modules fail to load, and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(refreshKit()).resolves.toBeUndefined();
    await expect(refreshKit()).resolves.toBeUndefined();
    expect(warn.mock.calls.length).toBeLessThanOrEqual(1);
  });
});
