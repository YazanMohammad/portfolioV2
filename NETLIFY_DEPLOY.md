# Deploying to Netlify

`netlify.toml` holds the build, functions, redirects and security headers. You do not type them in the UI.

## Steps

1. Push the repo to GitHub.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Leave the build settings as they are. They come from `netlify.toml`:
   build `pnpm install --frozen-lockfile && pnpm build`, publish `dist`, Node 22.
4. Set the environment variables below, then deploy.
5. Optional: add the custom domain. `yznmoh.com` redirects to `www.yznmoh.com`.

## Environment variables

Set these in **Site configuration → Environment variables**. Names only here; keep the values secret.

| Name | What it is |
|---|---|
| `DATABASE_URL` | Neon pooled connection string, used by the functions |
| `ADMIN_PASSWORD_HASH` | scrypt hash of the admin password (make it with `pnpm admin:hash`) |
| `SESSION_SECRET` | Long random secret. Also keys the IP hash for rate limits |
| `SITE_ORIGIN` | Public origin, for example `https://www.yznmoh.com` |

`PORT` and `BASE_PATH` are not needed. The build works without them.

Local only (in `.env`, never in Netlify): `DATABASE_URL_UNPOOLED` for migrations, `DATABASE_URL_TEST` and `DATABASE_URL_TEST_UNPOOLED` for tests, `BLOBS_SITE_ID` and `BLOBS_TOKEN` for the seed script.

## Local check

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm dev        # netlify dev on http://localhost:8888, runs Vite on 5173
env -u DATABASE_URL pnpm dev   # if your shell already exports DATABASE_URL: netlify dev lets shell vars beat .env
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `Missing environment variable: X` in a function | Add `X` in Netlify and redeploy |
| `/api/...` returns HTML | Check the `/api/*` redirect is before `/*` in `netlify.toml` |
| Page 404 on refresh | Check the `/* → /index.html` redirect is last |
