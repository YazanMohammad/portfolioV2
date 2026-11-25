import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  loadRootEnv: vi.fn(), hashPassword: vi.fn(async () => "test-hash"),
  blobStore: new Map<string, { data: ArrayBuffer; metadata: Record<string, unknown> }>(), purgeSpy: vi.fn(),
}));
vi.mock("../../db/load-env", () => ({ loadRootEnv: mocks.loadRootEnv }));
vi.mock("../../server/password", () => ({ hashPassword: mocks.hashPassword }));
vi.mock("./helpers", () => ({ TEST_PASSWORD: "test-password-only", blobStore: mocks.blobStore, purgeSpy: mocks.purgeSpy }));
const originalPath = expect.getState().testPath;

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  mocks.blobStore.clear();
  vi.stubEnv("DATABASE_URL_TEST", undefined);
  vi.stubEnv("DATABASE_URL", "postgres://production.invalid/db");
  vi.stubEnv("SITE_ORIGIN", "https://unchanged.test");
  vi.stubEnv("SESSION_SECRET", "unchanged");
  vi.stubEnv("ADMIN_PASSWORD_HASH", "unchanged");
});
afterEach(() => {
  expect.setState({ testPath: originalPath });
  vi.unstubAllEnvs();
  vi.doUnmock("@netlify/blobs");
  vi.doUnmock("@netlify/functions");
});

async function loadSetup(path = "C:/repo/tests/api/public.test.ts") {
  expect.setState({ testPath: path });
  await import("./setup");
}

describe("API harness setup without a database connection", () => {
  it("does nothing when the test URL is unset", async () => {
    await loadSetup();
    expect(mocks.loadRootEnv).toHaveBeenCalledOnce();
    expect(process.env.DATABASE_URL).toBe("postgres://production.invalid/db");
    expect(process.env.SITE_ORIGIN).toBe("https://unchanged.test");
    expect(mocks.hashPassword).not.toHaveBeenCalled();
  });
  it("rejects the production URL before initializing anything", async () => {
    vi.stubEnv("DATABASE_URL_TEST", process.env.DATABASE_URL);
    await expect(loadSetup()).rejects.toThrow("DATABASE_URL_TEST must differ from DATABASE_URL.");
    expect(mocks.hashPassword).not.toHaveBeenCalled();
  });
  it.each(["C:/repo/server/http.test.ts", "C:\\repo\\tests\\api\\public.unit.test.ts"])("leaves %s isolated", async (path) => {
    vi.stubEnv("DATABASE_URL_TEST", process.env.DATABASE_URL);
    await loadSetup(path);
    expect(mocks.loadRootEnv).not.toHaveBeenCalled();
    expect(mocks.hashPassword).not.toHaveBeenCalled();
  });
  it("configures test env and shared in-memory services without opening the database", async () => {
    vi.stubEnv("DATABASE_URL_TEST", "postgres://test.invalid/db");
    await loadSetup("C:\\repo\\tests\\api\\public.test.ts");
    expect(process.env.DATABASE_URL).toBe("postgres://test.invalid/db");
    expect(process.env.SITE_ORIGIN).toBe("https://site.test");
    expect(Buffer.from(process.env.SESSION_SECRET!, "base64")).toHaveLength(32);
    expect(process.env.ADMIN_PASSWORD_HASH).toBe("test-hash");
    expect(mocks.hashPassword).toHaveBeenCalledWith("test-password-only");
    const { getStore } = await import("@netlify/blobs");
    const store = getStore("files");
    const bytes = new Uint8Array([1, 2, 3]).buffer;
    await store.set("key", bytes, { metadata: { contentType: "image/png" } });
    expect(await store.getWithMetadata("key", { type: "arrayBuffer" })).toEqual({ data: bytes, metadata: { contentType: "image/png" } });
    await store.delete("key");
    expect(await store.getWithMetadata("key", { type: "arrayBuffer" })).toBeNull();
    const { purgeCache } = await import("@netlify/functions");
    await purgeCache({ tags: ["content"] });
    expect(mocks.purgeSpy).toHaveBeenCalledWith({ tags: ["content"] });
  });
});
