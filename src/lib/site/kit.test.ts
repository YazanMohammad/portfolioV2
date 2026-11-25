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
  it("injects one module script (no eval), inits once, then refreshes; warns once on failure", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const evalSpy = vi.spyOn(globalThis, "Function");
    const refresh = vi.fn();
    const mountAll = vi.fn();
    const append = vi.spyOn(document.head, "appendChild").mockImplementation(((node: Node) => {
      const el = node as HTMLScriptElement;
      window.__kit = { modules: [{ refresh, mountAll }, {}], errors: [new Error("one module failed")] };
      queueMicrotask(() => el.dispatchEvent(new Event("load")));
      return node;
    }) as typeof document.head.appendChild);

    await expect(refreshKit()).resolves.toBeUndefined(); // first call: init-once, no refresh
    expect(refresh).not.toHaveBeenCalled();
    await expect(refreshKit()).resolves.toBeUndefined(); // second call: refresh + mountAll
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(mountAll).toHaveBeenCalledTimes(1);
    // moments.js caches mountAll(document) forever; a body root skips the cache so a footer rendered later still mounts
    expect(mountAll).toHaveBeenCalledWith(document.body);

    expect(append).toHaveBeenCalledTimes(1);
    const script = append.mock.calls[0]![0] as HTMLScriptElement;
    expect(script.tagName).toBe("SCRIPT");
    expect(script.type).toBe("module");
    expect(script.getAttribute("src")).toBe("/kit-entry.js");
    expect(evalSpy).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
