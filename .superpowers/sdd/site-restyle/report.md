# Site restyle — editorial preview

## Outcome
Public routes now use an original editorial system rather than the design kit. No push or deployment. Branch: `site-restyle`, starting at `df7fb5a`; `redesign-v2` is unchanged. This branch is the requested copy preview, not approval to publish or update CMS content.

## Before diagnosis
The old page looks assembled rather than composed: the same dark inset panels hold projects, experience, skills and a placeholder portrait, with blue chips and filled buttons repeated across them. A fake browser window repeats the project index already shown below. Tiny sans-serif headings, equal card columns, icon tiles and oversized empty screen-height sections flatten the hierarchy; the phone version merely stacks the kit, keeping its dead space and dense panels. The result says software template before it says Yazan.

## Design decisions
- Warm paper `#f4f1ea`, ink `#24221f`, muted `#625c54`, rules `#c6beb1`, one ink-red accent `#a33424`; secondary paper `#e9e3d8`. No gradients, glows, blurred surfaces, blue CTAs, badges or icon tiles.
- Self-hosted Instrument Serif regular/italic latin WOFF2 for display, existing Instrument Sans for body/small text. Instrument Serif's downloaded licence explicitly says SIL OFL 1.1 (`public/fonts/instrument-serif-OFL.txt`). The two added font binaries are 21,032 and 22,128 bytes. No font/CDN request at runtime.
- Twelve-column grid, 24px gutters, deliberate blank margin columns, 64px desktop and 24px phone edges. Scale is based on 18px × 1.25; display headings fluid. No fixed screen-height sections.
- Name-led masthead, role and location margin notes, asymmetric intro. Numbered project index with large titles and genuine API pictures when supplied. With no image, three title-based typographic plates replace fake application windows.
- Ruled experience/education lists with margin dates, plain grouped skills, about as a short column, large contact invitation and the original working form.
- Project article: serif title, ruled facts, 65ch Markdown, contained images/code/tables, styled lists/quotes. Public article headings normalize to h2 without skipped levels. Admin Markdown heading treatment is unchanged (article normalization is opt-in).
- One 650ms headline entrance; reduced-motion disables it. Underline draw/ink shift on links, visible focus rings, 44px targets. Mobile index is React-controlled, closes on selection/Escape and returns focus on Escape.

## Copy changes (7 rewritten strings)
All rewritten facts come from existing copy.ts/fallback/seed. PROFILE_INTRO and PROFILE_ABOUT are mirrored in fallback.json. The database was not changed; API content still takes precedence over the snapshot.

### 1
- Old: I'm an AI engineer in Jordan. I build web apps with React and ASP.NET Core, and I work with LLMs.
- New: I'm an AI Engineer in Jordan. I write web apps with React and ASP.NET Core, and work with LLMs.

### 2
- Old: I write TypeScript, Python and C#. I build web apps from the database to the screen, with React on the front and ASP.NET Core and MS SQL Server behind it.
- New: I write TypeScript, Python and C#. My web projects use React, ASP.NET Core and MS SQL Server.

### 3
- Old: Before that I was a software engineering intern at Xocialive in Jordan, from Sep 2024 to Jan 2025. I built and maintained web apps with React, ASP.NET Core and MS SQL Server, helped on the backend, tuned database queries and worked with the team on the UI.
- New: At Xocialive, I worked as a software engineering intern. I built and maintained web apps, worked on the backend and database queries, and helped the team with UI changes.

### 4
- Old: I studied computer science at Zarqa University. I'm open to full-time roles and freelance projects, and the form below reaches me.
- New: I studied computer science at Zarqa University. I'm open to full-time roles and freelance work.

### 5
- Old: AI engineer who builds software for teams
- New: I build for the web.

### 6
- Old: This project is not on the site. The list of projects is one click away.
- New: I couldn't find that project. You can find my work below.

### 7
- Old: This address does not lead anywhere. The work is on the home page.
- New: There's nothing at this address. My work is on the home page.

### Display additions and removals
These are presentation labels rather than additional personal claims:
- No visible menu button text → `Index +` / `Close −` (accessible name stays `Menu`).
- No section margin labels → `01 / Work`, `02 / Background`, `03 / Tools`, `04 / A little context`, `05 / Contact`.
- No project index numerals → `01`, `02`, `03` (entry numbering, not achievement metrics).
- Copyright/duplicated section footer → name and `AI Engineer`, existing social links, and `Set in Instrument Serif & Instrument Sans.`
- Repeated hero project window and `More projects` subheading → omitted; all projects appear once in the index in API order.
- Placeholder profile monogram → omitted when no actual portrait is supplied; supplied photo still renders.
- Education description `GPA 76.1%` → not displayed (no metrics). Stored content remains unchanged.
- AI role employer/location/dates/bullets → not displayed, even if provided by the API. `AI Engineer` stands alone. Xocialive remains in the internship list and about text.
- Project titles, summaries, technology names, URLs, form labels/status/error copy and the contact invitation remain unchanged.

## Engineering and test changes
- Deleted public/assets, public/boot.js, public/kit-entry.js, the public kit loader and its tests, kit tracked-file test, old kit-only CSS/token checks, obsolete ProjectWindow and kit gitignore allowlist.
- Replaced layout/kit assertions with editorial and behavioral assertions. Kept content API/snapshot/retry, empty section, project detail/loading/error/404, URL safety, Markdown sanitization/image, contact form pending/success/errors/rate-limit/rapid submission/unmount, labels and navigation coverage.
- The admin's existing disableKit helper is intentionally left alone: it is harmless when there are no kit styles and avoids changes under admin paths. Root admin tokens and all admin components/pages/lib files are unchanged. Public CSS is scoped under `.site-shell`.
- No dependencies installed, no package/lock/minimumReleaseAge changes, no .env changes, no database operations. CSP configuration is unchanged; production HTML has no inline executable script. Existing JSON-LD data and SEO transform remain.
- Found a cold Windows lazy-import timing failure in `src/test/a11y.test.tsx`: dashboard remained in Suspense beyond Testing Library's 1s default. Reproduced in isolation; changing only the wait timeout to 5s made all 12 accessibility tests pass. No admin production code changed.

## Verification
- RED: all 6 new editorial contracts failed against the old site, then passed. New article-heading regression failed before the implementation and passed afterward.
- Final `pnpm test`: **78 files passed, 12 skipped; 1117 tests passed, 214 skipped; 0 failures** (1331 discovered). Skipped tests are the existing DB-dependent suites; no DB was accessed.
- `pnpm typecheck`: exit 0.
- `pnpm build`: exit 0. Public entry `dist/assets/index-CqmuTKfV.js`: **482.96 kB**, gzip **146.32 kB** (below ~489 kB). CSS **83.53 kB**, gzip **14.46 kB**. Added font files are separate static assets, not entry JS.
- `git diff --check`: clean.
- Chrome/Playwright audit at 1440, 1024, 768, 390 and extra 320px: no horizontal overflow, no visible controls below 44px, no missing same-page anchor targets, one h1, local display font loaded, headline animation `none` under reduced motion. Keyboard skip link focuses main; phone menu opens/closes, Escape returns focus; 404 route works.
- Computed palette text contrast on paper: ink **14.07:1**, muted **5.86:1**, accent **6.06:1**. Reverse ink/paper has the same ratio.
- Three complete screenshot/inspection rounds. After round one, increased phone project-title tap area to 44px. Round two and three confirmed the page still reads cleanly at all requested widths. Full-size crops of the desktop hero and phone hero/index were also inspected.
- Dev server started only with `pnpm dev:web --port 5199 --strictPort`. Entire process tree PID 45380 (including Vite listener PID 2820) stopped with `MSYS_NO_PATHCONV=1 taskkill /PID 45380 /T /F`. Subsequent socket connection returned **10061**: port 5199 is free.

## Screenshot evidence
Folder: `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/site-restyle-shots/`

Before: `before-home-1440.png`, `before-home-390.png`.
For each of `round1`, `round2`, `round3`:
- `{round}-home-1440.png` (1440×900 viewport, full page)
- `{round}-home-1024.png` (1024×900 viewport, full page)
- `{round}-home-768.png` (768×900 viewport, full page)
- `{round}-home-390.png` (390×900 viewport, full page)
- `{round}-project-1440.png`, `{round}-project-390.png` (full page)

All screenshots were opened with the image tool and visually inspected. Browser audit evidence: `browser-audit.json`. Reproduction scripts in scratch: `site-restyle-capture.cjs`, `site-restyle-audit.cjs`.

## Boundaries / concerns
- Vite alone has no live API. Home screenshots show the real snapshot fallback. Standard project screenshots deliberately show the truthful API-unavailable state with snapshot title/summary and error text.
- `api-project-1440.png` and `api-project-390.png` are explicitly **Playwright route-fixture** success screenshots, not claimed live backend output. Their response uses the existing fallback project card plus the seed's empty Markdown body and null image URL. Both were also inspected. Real seeded project bodies are empty; no write-up was invented. Markdown behavior is exercised in unit tests.
- Contact send semantics are covered by the retained form tests; no real message was submitted and no database-backed admin e2e was run.
- The user's explicit brief to remove the kit overrides the taste skill's kit/deal/moment workflow. No kit-specific taste gate was run; real project tests/build plus Chrome inspection are the acceptance evidence.
- Publishing copy to an existing CMS, adding actual project images/write-ups or deploying requires a separate approved step. No push was made.
