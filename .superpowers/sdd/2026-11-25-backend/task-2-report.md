# Task 2 report

Status: implemented and verified offline. Live migration deferred by controller decision.
Commit subject: `feat(db): schema for v2, neon http client, first migration`.

## Implementation

- Nine tables exported from `db/schema.ts`: profile, projects, experience, education, skills, messages, loginAttempts, adminSessions, siteState. Snake-case SQL names, camelCase TypeScript properties.
- Serial content IDs; singleton integer IDs default to 1 with database checks; unique project slug; non-null text arrays default to PostgreSQL empty arrays; nullable contract fields preserved.
- SQL dates use string mode; all timestamps use timezone-aware date mode. Visibility defaults true and sort order defaults zero. Current/featured default false. Profile updatedAt and session createdAt/lastSeenAt default now; application writes remain responsible for refreshing timestamps.
- Neon HTTP client exports `getDb()` and a typed lazy `db` Proxy. Importing without DATABASE_URL is safe. First DB property access or getDb() throws exactly `DATABASE_URL missing` if absent. The singleton uses `drizzle(neon(url), { schema })`; function properties bind to the underlying database. No pool export.
- Root configs call the existing loadRootEnv() first and use the specified unpooled variables. Both use the same schema and migration directory. Added generate/migrate/migrate:test scripts, no push script.
- No placeholder URL was necessary: drizzle-kit generate works with its config URL undefined. Both unpooled variables were unset during generation, and no .env file exists. A DATABASE_URL was present in the inherited process environment; its value was not printed or used for a query. Client tests override it with unset/synthetic values and do not execute requests.

## TDD evidence (actual tool output excerpts)

Schema RED — `pnpm test --project node schema`, exit 1, before schema.ts existed:
```text
FAIL |node| db/schema.test.ts
Error: Cannot find module './schema' imported from C:/Projects/Personal/portfolioV2/db/schema.test.ts
Test Files 1 failed (1)
Tests no tests
```
This is the missing-module RED explicitly required by the brief, not a runtime behavioral assertion failure.

Schema GREEN — same command after implementation, exit 0:
```text
Test Files 1 passed (1)
Tests 4 passed (4)
```
Tests cover project slug/array metadata, both singleton checks and primary-key defaults, archive/IP columns and both composite indexes, exact supported exports and excluded legacy exports.

Client RED — `pnpm test --project node db/client.test.ts`, exit 1 before client.ts existed:
```text
Error: Cannot find module '/db/client' imported from C:/Projects/Personal/portfolioV2/db/client.test.ts
Test Files 1 failed (1)
Tests 2 failed (2)
```

Client GREEN — same command after implementation, exit 0:
```text
Test Files 1 passed (1)
Tests 2 passed (2)
```
Tests verify safe import without env, both lazy error paths, cached initialization, all schema-aware query tables, SQL generation through proxy and destructured method bindings, and batch availability. Synthetic Neon URL only; no query execution.

Full verification:
```text
pnpm typecheck -> exit 0 (tsc --noEmit)
pnpm test -> exit 0; Test Files 3 passed (3); Tests 9 passed (9)
git diff --check -> exit 0
```

## Generated migration

`pnpm db:generate` exited 0 offline and generated `db/migrations/0000_tan_nighthawk.sql`, `meta/0000_snapshot.json`, and `meta/_journal.json`.

Read the complete SQL and inspected metadata. Programmatic verification found exactly one SQL migration, one journal entry, nine snapshot tables, nine CREATE TABLE statements, two CHECK constraints, two CREATE INDEX statements, and two empty-array defaults.

- `technologies` and `bullets`: `text[] DEFAULT '{}'::text[] NOT NULL`.
- `profile_singleton` and `site_state_singleton`: corresponding id = 1 checks.
- `login_attempts_ip_hash_created_at_idx` and `messages_ip_hash_created_at_idx`: btree indexes on `(ip_hash, created_at)`.
- Project slug has its unique constraint. Session IDs are text primary keys for hashed tokens.
- Re-running `pnpm db:generate` and `pnpm exec drizzle-kit generate --config drizzle.test.config.ts` both exited 0 with `No schema changes, nothing to migrate`.

## Versions and install

Resolved by pnpm with minimumReleaseAge: 1440 left unchanged:
- @neondatabase/serverless 1.2.1 (dependency)
- drizzle-orm 0.45.4 (dependency)
- drizzle-kit 0.31.11 (devDependency)
- pnpm 10.34.9; Node v24.20.0; Vitest 5.1.1.

No release-age override or exclusion used. No direct pg or drizzle-zod dependency added. Install emitted existing Recharts/OpenTelemetry deprecation warnings and drizzle-kit's transitive @esbuild-kit deprecation warnings; install succeeded. Git emitted normal LF-to-CRLF warnings on package/lockfile, with no whitespace errors.

## Files

Created:
- db/schema.ts
- db/schema.test.ts
- db/client.ts
- db/client.test.ts
- drizzle.config.ts
- drizzle.test.config.ts
- db/migrations/0000_tan_nighthawk.sql
- db/migrations/meta/0000_snapshot.json
- db/migrations/meta/_journal.json
- .superpowers/sdd/2026-11-25-backend/task-2-report.md

Modified: package.json, pnpm-lock.yaml.
No docs files, other .superpowers files, workspace policy, or existing load-env helper changed. No push performed.

## Self-review and concerns

Checked implementation against the brief, global constraints, and contract section 3. Confirmed names, nullability, array/date/timestamp modes, default values, singleton checks, indexes, supported exports, lazy client error, schema-aware HTTP client, scripts and config env selection. SQL generation is stable and typecheck/full test suite pass. No code issues found in this review.

Brief Step 5 is deferred: there is no authorized Neon test database or test unpooled URL. Did not run db:migrate:test, apply SQL, or select count(*) from profile. No claim of live database compatibility/persistence is made. Controller must create the Neon test branch and run those checks before live database acceptance. Contract YearMonth values will require application conversion to/from PostgreSQL dates in later tasks; this task follows the mandated date storage.
