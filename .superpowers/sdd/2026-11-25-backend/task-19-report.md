# Task 19 — live backend verification

Date: November 26, 2026. Verified revision: `1d814d5533de326b6cdf4448e8fdf45a166638e4`, branch `redesign-v2`.

## Verdict

**Baseline needs three fixes.** Unit/DOM tests, typecheck, production build, all 14 function bundles, test-branch seed, public smoke, and authentication/origin/rate-limit checks pass. Baseline upload routing returns 404 rather than 415, and baseline browser smoke cannot boot React under the local production CSP. After clone-only fixes, browser smoke reaches a separate incorrect message-list selector. The three-fix patch passes the full E2E smoke, tests, typecheck, build, and bundling.

Patch: `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/task-19-fixes.patch`.
**Not applied to the main tree; no commits or pushes.** The requested report is the only project file written in the main tree.

## Isolation and setup

- Clone: `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/pv2-verify`.
- `git clone --branch redesign-v2 C:/Projects/Personal/portfolioV2 C:/Users/Yzn/AppData/Local/hermes/cache/scratch/pv2-verify`: exit 0. `git rev-parse HEAD` confirmed the revision above.
- Clone `.env` copied from the original with **both database connection variables replaced by the corresponding TEST variables**. No production database connection was opened. The inherited shell `DATABASE_URL` was removed for seed/dev startup.
- A random temporary password was written privately to scratch and hashed using `hashPassword` from `server/password.ts`; only the hash was put in clone `.env`. No password, database connection string, or environment secret was printed.
- Clone `SITE_ORIGIN` was `http://localhost:8890`; Netlify dev port 8890, target/Vite port 5174 with `--strictPort`. Playwright baseURL was 8890. No services were started in the main tree or on 5173/8888.
- `pnpm install --frozen-lockfile --config.node-linker=hoisted`: **exit 0**, 20.1 seconds. No lockfile fallback needed; minimumReleaseAge was not changed. pnpm warned that build scripts for netlify-cli and unix-dgram were ignored; bundling/dev nevertheless worked.

## Brief Steps 1–4: command results

| Command / run | Exit | Observed result |
|---|---:|---|
| Initial `pnpm test`, with requested local port overrides | 1 | 1105 passed, 214 skipped, 1 failed: `netlify/netlify-config.unit.test.ts:33` hard-codes 8888/5173. This is verification-environment drift, not a baseline defect. |
| Second test run with original config but bundle ZIPs still in source | 1 | 1105 passed, 214 skipped, 1 failed: API function-inventory test rejects generated ZIP/manifest files. See bundler output-directory note below. |
| Clean baseline `pnpm test`, temporarily restoring only the original config port literals and removing generated source artifacts | 0 | **1106 passed, 214 skipped; 77 files passed, 12 skipped.** Original port literals were restored only for assertions, never to launch a server. |
| `pnpm typecheck` | 0 | No errors. |
| `env -u PORT -u BASE_PATH pnpm build` | 0 | 2991 modules; production build completed. Non-blocking warning: JS chunk approximately 843.65 kB, above 500 kB. |
| `pnpm exec netlify functions:build` | 1 | CLI requires `--src` or `functionsSource`; this version did not infer source from `[functions].directory`. |
| `pnpm exec netlify functions:build --src netlify/functions` | 0 | All **14 ZIPs** built; no “cannot resolve” errors. Default destination was the source directory; generated ZIPs/manifest were subsequently removed. |
| `pnpm exec netlify functions:build --src netlify/functions --functions .netlify/task19-functions`, after patch | 0 | **14 sources, 14 bundles, zero missing**, no resolution errors; isolated output avoids inventory-test pollution. |
| Patched `pnpm typecheck` | 0 | No errors. |
| Patched `env -u PORT -u BASE_PATH pnpm build` | 0 | Production build still passes; same chunk warning. |
| Patched `pnpm test`, original config literals for assertion | 0 | **1106 passed, 214 skipped**, 77 files passed / 12 skipped. |
| Patched `pnpm test --reporter=json --outputFile=../task19-vitest.json` | 0 | Same totals, zero failures; counts below computed from real JSON assertions and configured project membership. |
| `git apply --reverse --check ../task-19-fixes.patch`; `git diff --check` | 0 | Patch matches verified clone changes; no whitespace errors. |

Project counts: **node 759 passed / 214 skipped; dom 347 passed / 0 skipped**. The 214 skipped tests are opt-in database/API integration tests: plain `pnpm test` does not opt into `RUN_DB_TESTS=1`. Do not interpret these totals as a live integration-test-suite pass. Live database-backed behavior was checked separately below.

Functions bundled: admin-collection, admin-files, admin-messages, admin-profile, admin-summary, api-not-found, auth-login, auth-logout, auth-me, content, cv, files, messages, project.

## Test seed and dev startup

`env -u DATABASE_URL pnpm db:seed --force`: **exit 0**. Seeded 1 profile, 3 projects, 2 experience, 1 education, 14 skills. Exactly one warning for missing Blobs credentials; CV was not stored and images were 0/3 stored. Public content confirmed three null image keys and `/cv` returned JSON 404.

`env -u DATABASE_URL pnpm dev`: started successfully on 8890, Vite on 5174, all 14 functions loaded. **No EPERM** with the hoisted install; no offline fallback needed. Shell values did not override the clone's test database.

## Public HTTP smoke (real `curl -i`)

| Request | Status | Result |
|---|---:|---|
| `GET /api/content` | 200 | JSON with profile and exactly 3 projects; experience, education, skills present. |
| `GET /api/nope` | 404 | JSON `{error:{code:"not_found",message:"Not found."}}`, not HTML. **No redirect-3 force change needed for this observed request.** |
| `GET /cv` | 404 | JSON not_found, expected with missing CV. |
| `GET /` | 200 | HTML and CSP header present. |

Observed CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`.

## Step 5: security smoke

| Check | Baseline result |
|---|---|
| Correct temporary password, `POST /api/auth/login` | **204**, Set-Cookie. |
| Local HTTP cookie contract | Name **session**; **HttpOnly; SameSite=Strict; Path=/; Max-Age=604800**. No Secure and no Domain, as required for local HTTP. Token never printed. |
| Authenticated `POST /api/admin/profile`, Origin `https://evil.test` | **403**, JSON forbidden_origin. |
| `GET /api/admin/profile`, no cookie | **401**, JSON unauthorized. |
| Six wrong passwords | **401, 401, 401, 401, 401, 429**; sixth response **Retry-After: 897** seconds. |
| PDF bytes named `x.png`, `POST /api/admin/files?kind=image` with valid session/Origin | **404**, JSON not_found: route was not discovered. This was not a Blobs failure. |
| Same upload after proposed literal-config-path fix | **415**, JSON unsupported_type. No Blobs storage needed because validation rejects before storage. |

The original security login and limiter run used IPv6 loopback. A separate successful IPv4 login supplied the supplementary upload regression check. The second/third Playwright runs resolved localhost to IPv4 in the clone-only browser launch config to avoid the deliberately locked-out IPv6 test client, preserving the same localhost Origin. No limiter code, database attempts, or security policy was changed.

## Playwright live smoke

Command: `E2E_ADMIN_PASSWORD=<read privately from scratch> pnpm e2e`, supplied by a Node child-process environment, never via echoed password text.

1. **Unmodified application baseline: 1 failed, 0 passed.** Timeout 240000 ms at `e2e/admin.smoke.spec.ts:22`, waiting for `getByLabel('Password')`. Not a label mismatch: browser console shows the CSP blocking the inline React Refresh preamble, followed by `@vitejs/plugin-react can't detect preamble. Something is wrong.` React never boots; only fallback HTML remains. A focused 10-second browser repro failed identically.
2. **After clone-only Vite/CSP-compatible fix: 1 failed, 0 passed, 16.8 seconds.** Login, project edit/save, public detail reflection, home reflection, restoration, and anonymous contact submission all passed. Failure at original line 60: `getByText('Smoke 1795672961003').first()` not visible after 5000 ms. Actual inbox contains `Smoke TesterUnread (no subject) ...`; it renders sender/subject/time, not the message body. The suggested fix is to fill the optional **Subject** field with the same unique `Smoke ${stamp}` value before submit (or select a unique sender button).
3. **After all three clone-only patch changes: 1 passed, 0 failed, 23.0 seconds.** Completed login → edit/save → public detail/home reflection → restore → contact send → unread badge/open/read transition → delete confirmation → message removal.

## Step 6: secrets search

`rg -n -i 'supabase.co|admin_token|postgres://' -g '!docs/**' -g '!pnpm-lock.yaml'`: exit **0**, **16 matching lines**.

The literal brief expectation of only one match is **not met**, but no live secret was found: one match is the intended public `CV_SOURCE_URL` at `db/seed-data.ts:7`; the other **15** are synthetic invalid database URLs in `tests/api/setup.unit.test.ts`, `describe-db.unit.test.ts`, and `db-safety.unit.test.ts`. No `admin_token` match. Ignored `.env` is not searched by default; this is the brief's scoped source scan, not a credential audit of ignored files.

## Patch contents and remaining actions

`task-19-fixes.patch` contains only:

1. `netlify/functions/admin-files.ts`: export the literal `/api/admin/files` in `config.path`. `path: PATH` bundles/imports successfully but was not registered by the Netlify route extractor. Real authenticated HTTP regression: **404 before, 415 after**.
2. `vite.config.ts`: disable HMR only when `NETLIFY_DEV === "true"`, which prevents the inline React Refresh preamble under Netlify's unchanged strict CSP. Ordinary Vite HMR remains enabled; production CSP is not weakened. Focused browser regression: missing login label before, visible after.
3. `e2e/admin.smoke.spec.ts`: populate unique subject text so the inbox selector targets a rendered value. Full smoke changes from line-60 selector failure to **1 passed**.

Local port overrides, temporary credential setup, browser IPv4 routing, and generated artifacts are **not in the patch**. Review/apply the patch in the owning agent's workflow; no main-tree fixes were made here. Brief Step 7 commit was intentionally omitted because the task explicitly forbids commit/push.

## Cleanup and evidence

- Netlify/Vite stopped. The background process kill initially left Windows descendants alive; their exact clone-owned process tree was inspected and terminated. Follow-up probes confirmed **8890 and 5174 unreachable on IPv4 and IPv6**. No other agent's process was terminated.
- Temporary plaintext password file and supplementary cookie file **deleted and absence verified**. Clone `.env` contains only test-branch connection values plus the temporary password hash; it remains ignored.
- The first selector-failure E2E left one test-branch contact message (`Smoke 1795672961003`, no subject) unread. The final passing run restored its project summary and deleted its own message. The intentionally tested login lockout/session rows remain on TEST. Production was untouched.
- Scratch evidence: `task19-install.log`, `task19-test*.log`, `task19-vitest.json`, `task19-counts.json`, `task19-typecheck*.log`, `task19-build*.log`, `task19-functions*.log`, `task19-seed.log`, `task19-dev.log`, `task19-smoke*.txt/json`, `task19-security.json`, `task19-e2e-baseline.log`, `task19-e2e-selector-red.log`, `task19-e2e.log`, `task19-upload-red.log`, `task19-upload-green.log`, `task19-browser-red.log`, `task19-browser-green.log`, `task19-diagnose.json`, `task19-secrets.log`, and `task19-cleanup.json`. No credential values are needed to read these results.

## Follow-up — fixes, admin split, live re-verification (November 26, 2026)

Application revision: `12544b6` (`perf: load the admin only on admin routes`), following `53ed239` (`fix: literal function routes, no HMR under netlify dev, e2e subject`). No pushes. This appended report is the third commit; the application tested is unchanged by that documentation commit.

### Changes and regression evidence

- Applied the supplied patch with `git apply --exclude=vite.config.ts`; manually applied its Vite hunk because the newer `watch.ignored` setting overlapped. Both HMR control and watch exclusions remain.
- Added `netlify/function-routes.unit.test.ts`: TypeScript AST parsing of all 14 function sources without importing any handlers or connecting to a database. Checks literal string/array paths, including all 12 `admin-collection` paths; regression fixtures reject identifiers, mixed arrays/spreads, and template expressions. RED caught `admin-files` before the patch; GREEN: 21 tests passed.
- Explicit exception: `api-not-found.ts` intentionally has no `config` and is reached exclusively through the existing TOML fallback redirect. It is still parsed, and a future config must use literals. The pre-existing function-inventory tests enforce its redirect-only contract. Adding an `/api/*` route to this function would change routing precedence, so it was not done.
- `src/App.tsx` lazily imports all eight admin pages plus `RequireAdmin` and `AdminLayout`; a minimal status fallback wraps routing. The route-table test now awaits lazy rendering. Added a DB-free eager-admin-import regression (observed RED with ten eager imports, then GREEN).

### Production bundle and gates

Actual `pnpm build` at baseline `766a2bb`: public entry `index-TYW_rtu-.js` **844.80 kB**, gzip **258.97 kB**, with a >500 kB warning. This differs from the approximate 954 KiB in the request.

After splitting: public entry `index-BioWYmV-.js` **489.30 kB**, gzip **148.04 kB**. Admin pages/layout and dependencies are separate lazy chunks; no >500 kB warning. CSS is unchanged at 78.65 kB (gzip 13.79 kB). Sizes are Vite's decimal kB, not KiB, and refer to the generated entry rather than every static public/kit asset.

Final application gates at `12544b6`:

| Command | Result |
|---|---|
| `pnpm test` | Exit 0: **1129 passed, 214 skipped**, 79 files passed / 12 skipped; 30.92 seconds. Skips remain opt-in DB/API integration tests, not a live suite pass. |
| `pnpm typecheck` | Exit 0, no diagnostics. |
| `pnpm build` | Exit 0, 2992 modules, entry sizes above; 4.03 seconds. |
| Focused first-fix tests | 136 passed across AST routes, admin-files, and admin-collection. |
| Focused split + route table | 2 passed. |

### Live isolated clone verification

- Fetched local origin and checked out detached `12544b6` in the existing hoisted-install clone. Preserved only its port/script/Playwright overrides and ignored environment; stashed local edits first, resolved the Vite stash conflict to the committed version containing both settings. No clone commits. Lockfile unchanged, so no install refresh required. No minimumReleaseAge changes.
- Generated a new random password in a private scratch file and set only its hash in clone `.env`. Verified, without displaying values, that both active clone database connection variables exactly match their corresponding TEST variables. No production database operations or reseeding.
- Started `env -u DATABASE_URL pnpm dev`; Netlify 8890 and Vite 5174. Real `curl /api/content`: **200**.
- Authenticated login: **204**. Multipart PDF bytes named `x.png`, `kind=image`: **415**, `unsupported_type`, “That file type is not allowed.”
- Real 67-byte PNG named `x.png`, `kind=image`: **201**, `image/png`, size 67. Read back the returned file through the public file handler: **200**, `image/png`, exactly **67 bytes**. Local Blobs worked; this does not prove deployed Blobs credentials. The unreferenced test PNG remains only in local emulator storage.
- Fresh Chrome public-home navigation: **zero requests for admin page/component source modules**. Shared query-client code remains shared intentionally.
- Temporary password supplied privately through the child-process environment to `pnpm e2e`: **1 passed**, smoke 18.7 seconds / total 19.2 seconds. Project edit restored and smoke message removed by the test.
- Stopped clone-owned node process trees with Windows `taskkill /T /F`; tracked shell was already exited afterward. Verified ports **8890 and 5174 unreachable on both IPv4 and IPv6**. Deleted temporary plaintext password and cookie files and verified absence. Clone-only port/browser settings and ignored temporary hash remain; no credentials printed.

Evidence: `task19-followup-dev.log`, `task19-followup-uploads.json`, `task19-followup-content.json`, and refreshed `task19-e2e.log` under scratch. Main-tree verification output was captured by the terminal tool. Existing earlier baseline caveats above remain historical; the routing, CSP boot, and smoke-selector failures are fixed at the application revision stated here.

