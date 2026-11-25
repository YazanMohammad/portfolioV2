import { afterAll, beforeAll, expect, it, vi } from "vitest";

// SQL-shape tests: real drizzle + Neon driver, with the HTTP fetch stubbed, so no database is needed.
type Query = { query: string; params: unknown[] };
const sent: Query[][] = [];
let reserve: typeof import("./rate-limit").reserveLoginAttempt;
let markSuccess: typeof import("./rate-limit").markLoginSuccess;
let savedUrl: string | undefined;

function answer(query: string) {
  // Only the INSERT ... RETURNING id gets a row; Neon sends rows as arrays.
  return query.startsWith("insert")
    ? { fields: [{ name: "id", dataTypeID: 23 }], rows: [["7"]], rowCount: 1, command: "INSERT" }
    : { fields: [], rows: [], rowCount: 0, command: "SELECT" };
}

beforeAll(async () => {
  savedUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = "postgresql://user:pass@ep-shape-test-pooler.example.neon.tech/db";
  vi.stubGlobal("fetch", async (_url: unknown, init: { body: string }) => {
    const body = JSON.parse(init.body) as Query | { queries: Query[] };
    const queries = "queries" in body ? body.queries : [body];
    sent.push(queries);
    const results = queries.map((q) => answer(q.query));
    return new Response(JSON.stringify("queries" in body ? { results } : results[0]), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  });
  ({ reserveLoginAttempt: reserve, markLoginSuccess: markSuccess } = await import("./rate-limit"));
});

afterAll(() => {
  vi.unstubAllGlobals();
  if (savedUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = savedUrl;
});

const HASH = "h'); drop table login_attempts; --";
const NOW = new Date("2026-11-25T12:00:00.000Z");

it("reserveLoginAttempt runs lock, prune, insert, count in one transaction", async () => {
  sent.length = 0;
  await expect(reserve(HASH, NOW)).resolves.toEqual({ allowed: true, attemptId: 7 });
  expect(sent).toHaveLength(1);
  const [lock, prune, insert, count] = sent[0];
  expect(sent[0]).toHaveLength(4);
  expect(lock.query).toMatch(/^SELECT pg_advisory_xact_lock\(hashtextextended\(\$1::text, \$2::bigint\)\)$/);
  expect(lock.params).toEqual([HASH, "1"]);
  expect(prune.query).toBe('delete from "login_attempts" where "login_attempts"."created_at" < $1::timestamptz - interval \'1 day\'');
  expect(prune.params).toEqual([NOW.toISOString()]);
  expect(insert.query).toMatch(/^insert into "login_attempts"/);
  expect(count.query).toMatch(/^select "created_at" from "login_attempts"/);
});

it("markLoginSuccess also prunes old rows", async () => {
  sent.length = 0;
  await markSuccess(HASH, 7, NOW);
  expect(sent).toHaveLength(1);
  expect(sent[0].map((q) => q.query.split(" ")[0])).toEqual(["update", "delete", "delete"]);
  expect(sent[0][2].query).toContain("interval \'1 day\'");
});

it("no value is spliced into the SQL text", async () => {
  sent.length = 0;
  await reserve(HASH, NOW);
  await markSuccess(HASH, 7, NOW);
  for (const q of sent.flat()) {
    expect(q.query).not.toContain("drop table");
    expect(q.query).not.toContain(NOW.toISOString());
  }
});
