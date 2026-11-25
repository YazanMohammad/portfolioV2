import crypto from "node:crypto";
import { inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "../../db/client";
import { loginAttempts, messages } from "../../db/schema";
import type { MessageInput } from "../../shared";
import { hashIp } from "../../server/ip";
import { checkLoginAllowed, insertMessageIfAllowed, messageRetryAfter, recordLoginAttempt } from "../../server/rate-limit";

// Runs only against the Neon test branch. Task 10 fills tests/api/setup.ts.
const TEST_URL = process.env.DATABASE_URL_TEST;

const MIN = 60_000;
const used: string[] = [];

// Random hash per test so tests never share rows.
function freshHash(): string {
  const hash = crypto.randomBytes(32).toString("hex");
  used.push(hash);
  return hash;
}

const input: MessageInput = { name: "Test", email: "test@example.com", subject: null, message: "Hello", website: "" };

async function fail(hash: string, times: number, now: Date): Promise<void> {
  for (let i = 0; i < times; i++) await recordLoginAttempt(hash, false, new Date(now.getTime() + i * 1000));
}

describe.skipIf(!TEST_URL)("rate limits (real db)", () => {
  let savedUrl: string | undefined;

  beforeAll(() => {
    // Never touch the main database from tests.
    savedUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = TEST_URL;
  });

  afterAll(async () => {
    if (used.length > 0) {
      await db.delete(loginAttempts).where(inArray(loginAttempts.ipHash, used));
      await db.delete(messages).where(inArray(messages.ipHash, used));
    }
    if (savedUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = savedUrl;
  });

  it("login allowed with 4 failures", async () => {
    const hash = freshHash();
    const now = new Date();
    await fail(hash, 4, now);
    await expect(checkLoginAllowed(hash, new Date(now.getTime() + 5000))).resolves.toEqual({ allowed: true });
  });

  it("login blocked at 5 failures with retryAfter between 1 and 900", async () => {
    const hash = freshHash();
    const now = new Date();
    await fail(hash, 5, now);
    const result = await checkLoginAllowed(hash, new Date(now.getTime() + 5000));
    expect(result.allowed).toBe(false);
    if (result.allowed) return;
    expect(result.retryAfter).toBeGreaterThanOrEqual(1);
    expect(result.retryAfter).toBeLessThanOrEqual(900);
    expect(Number.isInteger(result.retryAfter)).toBe(true);
  });

  it("login allowed again after the window passes", async () => {
    const hash = freshHash();
    const now = new Date();
    await fail(hash, 5, now);
    await expect(checkLoginAllowed(hash, new Date(now.getTime() + 16 * MIN))).resolves.toEqual({ allowed: true });
  });

  it("success clears failures", async () => {
    const hash = freshHash();
    const now = new Date();
    await fail(hash, 4, now);
    await recordLoginAttempt(hash, true, new Date(now.getTime() + 5000));
    await fail(hash, 4, new Date(now.getTime() + 6000));
    await expect(checkLoginAllowed(hash, new Date(now.getTime() + 20_000))).resolves.toEqual({ allowed: true });
  });

  it("failures of another hash do not count", async () => {
    const hash = freshHash();
    const other = freshHash();
    const now = new Date();
    await fail(other, 5, now);
    await expect(checkLoginAllowed(hash, new Date(now.getTime() + 5000))).resolves.toEqual({ allowed: true });
    expect((await checkLoginAllowed(other, new Date(now.getTime() + 5000))).allowed).toBe(false);
  });

  it("3 messages allowed then 4th refused in the same hour", async () => {
    const hash = freshHash();
    const now = new Date();
    for (let i = 0; i < 3; i++) {
      await expect(insertMessageIfAllowed(hash, input, new Date(now.getTime() + i * 1000))).resolves.toBe(true);
    }
    await expect(insertMessageIfAllowed(hash, input, new Date(now.getTime() + 5000))).resolves.toBe(false);
    const retryAfter = await messageRetryAfter(hash, new Date(now.getTime() + 5000));
    expect(retryAfter).toBeGreaterThanOrEqual(1);
    expect(retryAfter).toBeLessThanOrEqual(3600);
  });

  it("4th allowed after an hour", async () => {
    const hash = freshHash();
    const now = new Date();
    for (let i = 0; i < 3; i++) await insertMessageIfAllowed(hash, input, new Date(now.getTime() + i * 1000));
    await expect(insertMessageIfAllowed(hash, input, new Date(now.getTime() + 61 * MIN))).resolves.toBe(true);
  });

  it("messages of another hash do not count", async () => {
    const hash = freshHash();
    const other = freshHash();
    const now = new Date();
    for (let i = 0; i < 3; i++) await insertMessageIfAllowed(other, input, new Date(now.getTime() + i * 1000));
    await expect(insertMessageIfAllowed(hash, input, new Date(now.getTime() + 5000))).resolves.toBe(true);
  });

  it("unknown ip bucket is rate limited too", async () => {
    // The unknown bucket is shared across tests; start from a clean slate.
    const hash = hashIp(null);
    used.push(hash);
    await db.delete(loginAttempts).where(inArray(loginAttempts.ipHash, [hash]));
    await db.delete(messages).where(inArray(messages.ipHash, [hash]));
    const now = new Date();
    await fail(hash, 5, now);
    expect((await checkLoginAllowed(hash, new Date(now.getTime() + 5000))).allowed).toBe(false);
    for (let i = 0; i < 3; i++) await insertMessageIfAllowed(hash, input, new Date(now.getTime() + i * 1000));
    await expect(insertMessageIfAllowed(hash, input, new Date(now.getTime() + 5000))).resolves.toBe(false);
  });

  it("concurrent messages never pass the limit", async () => {
    const hash = freshHash();
    const now = new Date();
    const results = await Promise.all(Array.from({ length: 8 }, () => insertMessageIfAllowed(hash, input, now)));
    expect(results.filter(Boolean)).toHaveLength(3);
  });
});
