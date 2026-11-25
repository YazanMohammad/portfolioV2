# Task 10 safety fix 1

Root cause: setup compared literal URLs, then replaced DATABASE_URL. resetDb's equality check was consequently tautological. A mocked regression against the old resetDb resolved and invoked the mocked executor instead of refusing.

Changed: shared fail-closed tests/api/db-safety.ts, setup.ts and helpers.ts. Private frozen originals include DATABASE_URL and DATABASE_URL_UNPOOLED before override. Parse PostgreSQL identity as lower-case hostname (known Neon -pooler alias removed), effective port (5432 default), decoded database path (one trailing slash normalized). Authentication and approved transport query settings do not establish database identity. Unknown query options, malformed URLs, missing production configuration and inconsistent test direct/pooled targets refuse before assignment. resetDb requires the captured configuration and exact pinned test URL before accessing db.execute. Errors never disclose URLs. Without DATABASE_URL_TEST setup remains a no-op after environment loading; integration suites retain their skip guards.

Commands (all from C:/Projects/Personal/portfolioV2):
- `pnpm test --project node tests/api/db-safety.unit.test.ts`: initial module-missing scaffold RED; rerun with empty interface scaffold: 19 behavioral failures, including old resetDb's promise unexpectedly resolving. DB client mocked throughout; all URLs synthetic.
- Same command after implementation: 19 passed / 1 file.
- `pnpm typecheck`: exit 0.

Limits: URL comparison cannot detect arbitrary DNS/CNAME aliases, provider routing aliases, proxies or multiple endpoint names serving one database. Only the known Neon -pooler mapping is normalized. A distinct Neon endpoint is accepted, not provider-verified as a separate branch. Operators must independently verify an isolated disposable branch before authorizing integration execution. Conservative query allowlist may reject other legitimate driver settings. No real database connection, reset, migration, provisioning, .env readout or integration-suite execution performed. OWED-DB remains open. Separate security review still required.
