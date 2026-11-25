import { expect, vi } from "vitest";
import { loadRootEnv } from "../../db/load-env";

const testPath = expect.getState().testPath?.replaceAll("\\", "/") ?? "";
if (testPath.includes("/tests/api/") && !testPath.endsWith(".unit.test.ts")) {
  loadRootEnv();
  const testUrl = process.env.DATABASE_URL_TEST;
  if (testUrl) {
    if (testUrl === process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL_TEST must differ from DATABASE_URL.");
    }
    process.env.DATABASE_URL = testUrl;
    process.env.SITE_ORIGIN = "https://site.test";
    process.env.SESSION_SECRET = Buffer.alloc(32, 7).toString("base64");
    const { TEST_PASSWORD, blobStore, purgeSpy } = await import("./helpers");
    const { hashPassword } = await import("../../server/password");
    process.env.ADMIN_PASSWORD_HASH = await hashPassword(TEST_PASSWORD);
    vi.doMock("@netlify/blobs", () => ({
      getStore: () => ({
        set: async (key: string, data: ArrayBuffer, options?: { metadata?: Record<string, unknown> }) => {
          blobStore.set(key, { data: data.slice(0), metadata: options?.metadata ?? {} });
        },
        getWithMetadata: async (key: string) => blobStore.get(key) ?? null,
        delete: async (key: string) => { blobStore.delete(key); },
      }),
    }));
    vi.doMock("@netlify/functions", () => ({ purgeCache: purgeSpy }));
  }
}
