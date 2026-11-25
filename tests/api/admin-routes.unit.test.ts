import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Every rejection below must happen before any I/O. Any touch of the DB client, the Neon driver,
// Blobs or the cache purge records the call and throws, and afterEach fails the test.
const io = vi.hoisted(() => ({ touched: [] as string[] }));
vi.mock("../../db/client", () => {
  const trap = (what: string) => { io.touched.push(what); throw new Error(`DB used: ${what}`); };
  return {
    db: new Proxy({}, { get: (_target, property) => trap(`db.${String(property)}`) }),
    getDb: () => trap("getDb"),
    assertDatabaseBinding: () => trap("assertDatabaseBinding"),
  };
});
vi.mock("@neondatabase/serverless", () => ({
  neon: () => { io.touched.push("neon"); throw new Error("Neon used"); },
}));
vi.mock("@netlify/blobs", () => ({
  getStore: () => { io.touched.push("blobs"); throw new Error("Blobs used"); },
}));
vi.mock("@netlify/functions", () => ({
  purgeCache: () => { io.touched.push("purgeCache"); throw new Error("Purge used"); },
}));

import { ADMIN_ROUTES, FOREIGN, HANDLERS, READ_ROUTES, SITE, WRITE_ROUTES, errorCode, label, send } from "./admin-routes";

const COOKIE = "__Host-session";
// Well-formed (43 base64url chars), so only the order of checks keeps it away from the DB.
const WELL_FORMED = `${COOKIE}=${"A".repeat(43)}`;
const GARBAGE = [
  `${COOKIE}=garbage`,
  `${COOKIE}=${"A".repeat(42)}`,
  `${COOKIE}=${"A".repeat(44)}`,
  `${COOKIE}=${"A".repeat(42)}=`,
  `${COOKIE}=${"A".repeat(42)}%`,
  `${COOKIE}=`,
  // Right shape but wrong cookie name for an https site: ignored, so no session.
  `session=${"A".repeat(43)}`,
  `${COOKIE.toLowerCase()}=${"A".repeat(43)}`,
];

beforeEach(() => {
  io.touched.length = 0;
  vi.stubEnv("SITE_ORIGIN", SITE);
  vi.stubEnv("SESSION_SECRET", Buffer.alloc(32, 7).toString("base64"));
});
afterEach(() => {
  vi.unstubAllEnvs();
  expect(io.touched, "a rejected request reached I/O").toEqual([]);
});

async function expectRejected(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await errorCode(response)).toBe(code);
  expect(response.headers.get("Set-Cookie")).toBeNull();
}

// Netlify path pattern to a RegExp: ":name" is one path segment.
function patternToRegExp(pattern: string): RegExp {
  const source = pattern.split("/").map(part => part.startsWith(":") ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("/");
  return new RegExp(`^${source}$`);
}
const asList = (value: unknown): string[] => value === undefined ? [] : Array.isArray(value) ? value as string[] : [value as string];
const isAdminPath = (path: string) => path.includes("/api/admin") || path === "/api/auth/me";

describe("completeness", () => {
  const dir = fileURLToPath(new URL("../../netlify/functions/", import.meta.url));
  const files = readdirSync(dir).filter(name => name.endsWith(".ts") && !name.endsWith(".test.ts")).sort();
  const load = async (name: string) => await import(pathToFileURL(dir + name).href) as { config?: { path?: unknown; method?: unknown } };

  it("every function file with an admin path is listed, and every listed file is one", async () => {
    const adminFiles: string[] = [];
    for (const name of files) {
      const paths = asList((await load(name)).config?.path);
      if (paths.some(isAdminPath)) adminFiles.push(name);
    }
    const listed = [...new Set(ADMIN_ROUTES.map(route => route.file))].sort();
    expect(listed).toEqual(adminFiles.sort());
    expect(Object.keys(HANDLERS).sort()).toEqual(adminFiles);
  });

  it("every listed route matches its file's config.path and method", async () => {
    for (const route of ADMIN_ROUTES) {
      const { config } = await load(route.file);
      const pathname = new URL(SITE + route.path).pathname;
      expect(asList(config?.path).some(pattern => patternToRegExp(pattern).test(pathname)), label(route)).toBe(true);
      const methods = asList(config?.method);
      if (methods.length) expect(methods, label(route)).toContain(route.method);
    }
  });

  it("every admin config.path pattern is exercised by at least one listed route", async () => {
    for (const file of Object.keys(HANDLERS)) {
      const routes = ADMIN_ROUTES.filter(route => route.file === file).map(route => new URL(SITE + route.path).pathname);
      for (const pattern of asList((await load(file)).config?.path)) {
        expect(routes.some(path => patternToRegExp(pattern).test(path)), `${file} ${pattern}`).toBe(true);
      }
    }
  });

  it("covers the contract §4 admin route count", () => {
    expect(ADMIN_ROUTES).toHaveLength(28);
    expect(new Set(ADMIN_ROUTES.map(label)).size).toBe(ADMIN_ROUTES.length);
  });
});

describe("no session -> 401 unauthorized", () => {
  it.each(ADMIN_ROUTES.map(route => [label(route), route] as const))("%s", async (_name, route) => {
    await expectRejected(await send(route), 401, "unauthorized");
  });
});

describe("foreign origin -> 403 forbidden_origin (well-formed session cookie)", () => {
  it.each(WRITE_ROUTES.map(route => [label(route), route] as const))("%s", async (_name, route) => {
    await expectRejected(await send(route, { origin: FOREIGN, cookie: WELL_FORMED }), 403, "forbidden_origin");
  });
});

describe("foreign origin without session -> 403", () => {
  it.each(WRITE_ROUTES.map(route => [label(route), route] as const))("%s", async (_name, route) => {
    await expectRejected(await send(route, { origin: FOREIGN }), 403, "forbidden_origin");
  });
});

describe("missing Origin header -> 403", () => {
  it.each(WRITE_ROUTES.map(route => [label(route), route] as const))("%s", async (_name, route) => {
    await expectRejected(await send(route, { origin: null, cookie: WELL_FORMED }), 403, "forbidden_origin");
  });
});

describe("lookalike and opaque origins -> 403", () => {
  const origins = ["null", "https://site.test.evil.test", "https://SITE.test", "http://site.test", "https://site.test/"];
  it.each(WRITE_ROUTES.map(route => [label(route), route] as const))("%s", async (_name, route) => {
    for (const origin of origins) await expectRejected(await send(route, { origin, cookie: WELL_FORMED }), 403, "forbidden_origin");
  });
});

describe("reads do not depend on Origin", () => {
  it.each(READ_ROUTES.map(route => [label(route), route] as const))("%s without session is 401 for any Origin", async (_name, route) => {
    for (const origin of [FOREIGN, null]) await expectRejected(await send(route, { origin }), 401, "unauthorized");
  });
});

describe("garbage session cookie -> 401", () => {
  it.each(ADMIN_ROUTES.map(route => [label(route), route] as const))("%s", async (_name, route) => {
    for (const cookie of GARBAGE) await expectRejected(await send(route, { cookie }), 401, "unauthorized");
  });
});
