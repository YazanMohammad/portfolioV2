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

## Review round 1 fixes (round4 / round5 evidence)

- Removed the tagline entirely from React, `copy.ts`, the static HTML shell and its build-time replacement. The name is the masthead, with role/location beside it; the existing intro is the italic serif lead. Added a project-data-driven contents strip, numbered in list order and linked to stable `#project-{slug}` row anchors; omitted with zero projects. API-supplied titles and snapshot titles are both tested.
- Set animated underline rest transforms to `scaleX(0)` and complete draws on hover/focus-visible. Body text links and mail links retain a real 1px underline with .18em offset. Chrome measured the mail underline at 1px and the nav transform at matrix(0,0,0,1,0,0) resting / matrix(1,0,0,1,0,0) hovering or keyboard-focused.
- Added `ProjectTitle` to set digit runs in Instrument Sans without changing accessible names. Used in row titles, detail h1, plates and hero contents; visually checked Portfolio V1 at all requested widths, including the large detail title.
- Unified desktop content on the column-4 start at both 1440 and 1024. Project text occupies 4–8 and plates 9–12; other content extends through column 12, with the hero lead ending at column 10. Eyebrows, technology marginalia, skill categories and dates use columns 1–3. Subgrid carries the same tracks through timeline/skills rows, including the undated AI Engineer row. Chrome measured content starts at x=398 / x=282 and date rails at x=64 / x=40 respectively. At 768 and 390 all content stacks from x=24.
- Selected work and its eyebrow share the text baseline. All plates use paper-2 fill, a 1px ink border, identical label/footer positions and 12px labels; only title alignment changes. Variants use list index rather than project id. Desktop technologies are stacked uppercase 12px marginalia; below 801px they return under the summary. Skills remain nowrap per item; mobile project-link gap is 8px 24px with 14.4px link text.
- Matched nav toggle accessible names to the visible Index + / Close − text, removing the leading space. Added open/Escape/focus-return/link-close coverage, including Escape from both the toggle and a focused menu link. Added contents/empty/API-title tests, plate ordering/row-anchor/digit contracts and static-shell tagline-removal regressions.
- RED evidence: the old menu label failed the new accessible-name test; Escape while the toggle retained focus failed before moving the handler to the shared header; the contents test failed before adding the strip; the CSS contract failed against the stub underline; a Chrome coordinate assertion caught nested timeline/skills content on the wrong left edge; static-shell and copy regressions caught the remaining tagline before removal.
- Fixed one existing test false-positive: its named-colour regex treated `white-space` as literal white. The matcher now excludes hyphenated identifiers; actual named colours remain forbidden. No production colour tokens or admin styles changed.

### Final gates
- `pnpm test`: **79 files passed, 12 skipped; 1122 tests passed, 214 skipped; 0 failures** (1336 discovered). Existing DB-dependent suites remain skipped; no DB operations were run.
- `pnpm typecheck`: exit 0. `pnpm build`: exit 0. `git diff --check`: clean apart from Git's existing LF-to-CRLF advisory warnings.
- Public entry `dist/assets/index-Ddn6BCwB.js`: **483.55 kB**, gzip **146.45 kB**. CSS `index-DRFOGBXM.css`: **85.57 kB**, gzip **14.85 kB**.
- Chrome/Playwright `channel: chrome`: no horizontal overflow at 1440, 1024, 768, 390 or the extra 320px probe; all contents anchors resolve. Desktop content/date/skill/role coordinates, plate fill/border/labels, focus/hover underlines, mail thickness and mobile menu behavior verified in the real browser. Evidence: scratch `site-restyle-round-fix.cjs` and `site-restyle-shots/round5-audit.json`.
- Captured and opened all eight screenshots in each of round4 and round5. After round4, corrected nested timeline/skills alignment and re-shot; the final round5 files were opened again, including full-resolution tablet marginalia and phone skills crops. Final files in `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/site-restyle-shots/`: `round5-home-1440.png`, `round5-home-1024.png`, `round5-home-768.png`, `round5-home-390.png`, `round5-project-1440.png`, `round5-project-390.png`, `round5-hero-1440.png` (1440×900), `round5-nav-hover.png`.
- Dev server ran only through `pnpm dev:web --port 5199 --strictPort`; stopped process tree PID 25736 using `MSYS_NO_PATHCONV=1 taskkill /PID 25736 /T /F`. Verified no netstat LISTENING row on 5199 and socket result **10061**.
- Admin production paths, DB and .env are unchanged; no dependencies installed, no push. Home screenshots use the real fallback snapshot; project screenshots deliberately retain the truthful API-unavailable state. No live API/backend or real form submission is claimed. All requested fixes are complete.

## Character round — poster / colour rhythm (round6 → round7)

- Replaced the quiet masthead with a two-line 18.5vw poster name, italic shifted surname and a short CSS-only letter entrance. An overlapping vermilion SVG stamp carries circular AI ENGINEER / JORDAN lettering and turns in 40 seconds; role and location remain ordinary accessible text. Reduced motion stops the stamp and entrance.
- Work stays on paper. Grouped Skills now precede Experience in page/nav order, on a full-width secondary-paper band with an aria-hidden large italic marquee. Its duplicate copies never enter the accessibility tree; the grouped lists still occur once. Hover or keyboard focus pauses the marquee; reduced motion wraps one static decorative copy.
- Experience and education reverse onto #1c1a17 ink, with outlined date rails, serif roles/places and thin paper-coloured rules. Contact uses #9e2f1f vermilion with a huge italic invitation and the existing working form; the colophon returns to ink. Kept all existing copy and AI role restrictions. No additional claims, dates or metrics.
- Project rows use 6.6vw titles and giant outlined serif index numerals. V1 is a deliberately smaller, regular-weight lining sans treatment in titles, plates and detail pages. Hover/focus italicises titles and draws the red underline. Fine-pointer users get an aria-hidden cursor-follow preview, -3° tilt, transform-only movement scheduled by requestAnimationFrame. Touch and reduced-motion users never render that duplicate; the normal preview remains in flow.
- Three original uneven SVG strokes: Jordan underline, active-nav circle and contact arrow; IntersectionObserver draws each once. The first two are vermilion; the arrow is reversed to paper on the vermilion ground for visibility. Reduced motion shows strokes fully drawn. Added vermilion/paper selection and focus treatments; retained skip-link, menu and form keyboard access.
- RED: four of the five new poster tests failed for the absent stamp, marquee, drawn accent and fine-pointer preview. All five now pass, including mocked reduced-motion/touch paths. Updated old text queries to target the real skills list and the complete intro after its word-level accent; heading-order test reflects Skills before Experience.
- Final `pnpm test`: **80 files passed, 12 skipped; 1127 tests passed, 214 skipped; zero failures**. Existing DB suites stayed skipped; no database access. `pnpm typecheck` and `pnpm build`: exit 0. Public entry `index-C2JZwAaH.js`: **486.81 kB**, gzip **147.80 kB**; CSS **93.41 kB**, gzip **16.44 kB**. No npm dependencies, admin source, root tokens, CSP or .env changes.
- Chrome/Playwright (`channel: chrome`) verified no horizontal overflow at **1440, 1024, 768, 390 and 320**. Reduced-motion computed stamp/marquee animations are `none`, stroke offset is zero, and cursor duplicates are absent. Actual touch contexts also have zero cursor duplicates. Desktop text audit minimum contrast **5.17:1**, zero failing text pairs and zero visible controls below 44px. Skip-link focus/Enter, mobile menu Escape/focus return, marquee hover/focus pause passed. Evidence: scratch `site-poster-capture.cjs`, `site-poster-a11y.cjs`, `round7-audit.json`, `round7-accessibility.json`.
- Opened every requested round6 and round7 image myself. Round6 exposed a 6px name overflow at the extra 320px probe and a locator-screenshot skip-link paint artifact; lowered the phone name clamp minimum and clipped the unfocused skip link without removing it from keyboard navigation. Also applied the V1 treatment consistently to detail/plate titles. Re-shot and inspected round7, including readable phone hero and lower-section crops. Final images: `round7-hero-1440.png`, `round7-home-1440.png`, `round7-home-390.png`, `round7-project-hover-1440.png`, `round7-contact-1440.png`, `round7-project-1440.png`, all under `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/site-restyle-shots/`.
- Screenshots use the real snapshot fallback; the project detail truthfully shows the API-unavailable message because only Vite is running. No project write-up or API response was invented. No actual form submission. Nothing requested was cut; the contact accent is a contrast-preserving reversal, not an omitted feature.
- Dev server process tree PID **38672** stopped with `MSYS_NO_PATHCONV=1 taskkill /PID 38672 /T /F`; port 5199 socket check returned **10061** (free). No push.

## Direction C — dither and grid (round8 → round9)

- Opened the chosen `site-directions.html` card C in Chrome and inspected its capture. Replaced the public cream/red/serif poster with #0c0c0c ground, #141414 experience surface, #262626 drawing rules, #eaeaea text, #8f8f8f marginalia and #d4ff3a emphasis. Contact is a full-bleed acid-green reversal with black text, black form rules and a mono arrow. Public selection and focus treatments use the new palette; root admin tokens and admin source are unchanged.
- Self-hosted latin variable Archivo (100–900 weight, 62.5–125% width; expanded/black display) and JetBrains Mono (100–800). Downloads are the Google Fonts latin WOFF2 builds, 90,104 and 40,404 bytes, with original OFL licences from google/fonts in `public/fonts/archivo-OFL.txt` and `jetbrains-mono-OFL.txt`. Removed both Instrument Serif binaries, its licence, stamp and stroke implementation, and public Instrument references. **Boundary exception:** the original Instrument Sans binary/root declaration and shared font licence remain solely to keep the admin unchanged. Chrome confirms only Archivo and JetBrains Mono load on the public page. No runtime dependency was added.
- Added an aria-hidden, fixed-aspect, DPR-aware 280px canvas halftone renderer with cached sphere/slab/ring geometry. Hero sphere drifts gently and moves its light toward the pointer; it uses rAF at at most ~30 rendered frames/second, pauses off-screen through IntersectionObserver and cancels/disconnects on unmount. Reduced motion draws exactly a static frame and schedules no loop. Static section solids, indexed project compositions and ordinary mono project-title labels use the same renderer.
- Preserved the full-width two-line name reveal, project contents strip, outlined giant numerals and fine-pointer cursor-follow plates. Removed the loose plate tilt. Replaced the rotating stamp with a bordered, accessible AI ENGINEER / JORDAN label, the nav pen circle with green brackets, and the Jordan pen underline with a green highlight. Registration corners and bracket numbers are decorative. Skills marquee uses mono and slash separators; compact category columns follow it, with exactly one accessible list and every skill once. Experience dates are mono, non-outlined margin text; the AI role still has no employer/dates/bullets. No new copy claims, CMS writes, metrics or invented project body.
- RED evidence: new label/static-canvas contracts failed against the old hero; the new Dither test first failed because the component did not exist. Added static reduced-motion drawing, off-screen pause/resume and unmount cleanup tests, updated previous stamp/stroke/no-canvas/grouped-list expectations and provided a jsdom null raster context (dedicated canvas tests use drawing spies). All original content, form, safety and admin tests remain.
- Final gates: `pnpm test` **81 files passed / 12 skipped; 1130 tests passed / 214 skipped; zero failures**. Existing DB-dependent suites remain skipped. `pnpm typecheck` and `pnpm build` exit 0. Entry `dist/assets/index-CsgvKdOk.js` **487.90 kB**, gzip **148.07 kB**; CSS **95.79 kB**, gzip **16.93 kB**. `git diff --check` clean after removing an extra blank EOF line.
- Chrome (`channel: chrome`) measured no horizontal overflow at 1440, 1024, 768, 390 or 320; computed public display/body fonts load from local assets. All checked text pairs pass 4.5:1, minimum **5.70:1**, including muted text on #141414. No visible control below 44px. Skip-link focus/Enter, mobile Escape/focus return and marquee hover/focus pause passed. Reduced-motion animation names are none, cursor duplicates absent, and actual canvas pixels remain identical between observations.
- DPR-2 instrumentation: backing canvas 560px; **124 callback samples, median 0.30ms, p95 0.50ms, maximum 0.60ms** (below the 2ms/frame requirement). Verified pointer changes pixels, scrolling off-screen stops hero draws, returning resumes, and reduced motion yields stable pixels. Evidence: `round9-audit.json`, `round9-accessibility.json`, `round9-performance.json` in the screenshot folder; scratch scripts `site-dither-capture.cjs`, `site-dither-a11y.cjs`, `site-dither-perf.cjs`.
- Captured and personally opened all six round8 and all six round9 images. Round8 showed decorative section solids sitting in grid column 4 over the text and the sphere painting over the last name; moved solids explicitly into the margin grid track and placed name type above the sphere. Also moved compact skills below the marquee. Final inspected captures: `round9-hero-1440.png`, `round9-home-1440.png`, `round9-home-390.png`, `round9-project-hover-1440.png`, `round9-contact-1440.png`, `round9-project-1440.png`, under `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/site-restyle-shots/`. Inspected readable phone hero/work/skills/experience crops and a full-resolution desktop skills crop as well.
- Home captures show the real snapshot fallback. Project detail retains the truthful API-unavailable state because only Vite ran; no API response/body was fabricated. No real form submission, DB or .env access/change, push, deployment, new npm package or admin source change. The brief overrides generic template/deal rules. Only requested removal not made is the admin-only Instrument Sans asset, retained to honour the stronger unchanged-admin boundary.
- Started only `pnpm dev:web --port 5199 --strictPort`; stopped tree PID **43580** with `MSYS_NO_PATHCONV=1 taskkill /PID 43580 /T /F`. The immediate socket probe returned **ECONNREFUSED**, confirming port 5199 is free.


## Editable site text and look — settings delivery (November 26, 2026)

### Outcome and scope

- Added singleton settings storage, authenticated settings GET/PUT, merged public content,
  Site text and Look admin routes, and public copy/theme consumption. No push or deployment.
- Followed the mid-task user change: **background stays #0c0c0c** and Look has **one Tone slider**,
  not seven colour pickers. Theme storage contains only hue, toggles, hero shape and highlight word.
  The initial API/admin commits preceded that change; `41edd08` incorporates the superseding design.
- Code commits: `b922a10` (DB), `1ac51d8` (API), `61c7267` (admin), `41edd08` (site and tone revision).
  The separate `docs: contract settings` commit contains this report and contract section 11.

### Text inventory — 84 copy leaves

Inspected `src/components/site`, `src/pages/site`, `index.html`, `vite-plugins/site-head.ts`,
and the date formatter. Centralised visible section/number labels, menu states, project contents
aria label, honeypot label, date words/month names, metadata defaults and all contact validation/status
copy. Existing profile/projects/experience/education/skills remain in their original admin editors.
The footer colophon uses the already editable profile name/headline; social labels use copy overrides.
Every string leaf below has a Site text field, default placeholder and field/group reset.

- **loading (1)**: `loading`.
- **skipLink (1)**: `skipLink`.
- **menuLabel (1)**: `menuLabel`.
- **menuOpen (1)**: `menuOpen`.
- **menuClose (1)**: `menuClose`.
- **meta (2)**: `meta.title`, `meta.description`.
- **dates (14)**: `dates.since`, `dates.until`, `dates.jan`, `dates.feb`, `dates.mar`, `dates.apr`, `dates.may`, `dates.jun`, `dates.jul`, `dates.aug`, `dates.sep`, `dates.oct`, `dates.nov`, `dates.dec`.
- **mainNavLabel (1)**: `mainNavLabel`.
- **nav (5)**: `nav.work`, `nav.experience`, `nav.skills`, `nav.about`, `nav.contact`.
- **hero (5)**: `hero.contentsLabel`, `hero.primary`, `hero.secondary`, `hero.emailLabel`, `hero.stageTitle`.
- **work (6)**: `work.sectionLabel`, `work.heading`, `work.moreHeading`, `work.viewProject`, `work.viewCode`, `work.viewLive`.
- **timeline (5)**: `timeline.sectionLabel`, `timeline.heading`, `timeline.experience`, `timeline.education`, `timeline.now`.
- **skills (2)**: `skills.heading`, `skills.sectionLabel`.
- **about (2)**: `about.heading`, `about.sectionLabel`.
- **contact (20)**: `contact.sectionLabel`, `contact.website`, `contact.invalidField`, `contact.errors.name`, `contact.errors.email`, `contact.errors.subject`, `contact.errors.message`, `contact.invalidForm`, `contact.heading`, `contact.lead`, `contact.labels.name`, `contact.labels.email`, `contact.labels.subject`, `contact.labels.message`, `contact.submit`, `contact.sending`, `contact.sent`, `contact.networkError`, `contact.rateLimited`, `contact.emailPrefix`.
- **project (8)**: `project.back`, `project.stack`, `project.role`, `project.links`, `project.notFound.heading`, `project.notFound.line`, `project.notFound.action`, `project.loadError`.
- **notFound (3)**: `notFound.heading`, `notFound.line`, `notFound.action`.
- **footer (6)**: `footer.rights`, `footer.sections`, `footer.elsewhere`, `footer.github`, `footer.linkedin`, `footer.email`.

Legacy copy leaves (for example hero.stageTitle, work.moreHeading, timeline.now and footer.rights)
are retained in the inventory/editor for backwards compatibility even when this selected public
composition does not display them. PROFILE_INTRO/PROFILE_ABOUT are existing seed/profile defaults,
not duplicate new settings fields. Runtime profile data remains editable on Profile.

### Storage, API and safety

- Generated `0001_familiar_titania.sql` with `pnpm db:generate`. Inspected the SQL: **CREATE TABLE
  site_settings only**, including singleton CHECK; no ALTER, DROP, DELETE or TRUNCATE.
  Applied once through **pnpm db:migrate:test**. No production migration, standalone seed or DB suite
  command was run against production; no environment values or database URLs were printed.
- JSON stores overrides, not required initial content. Missing row, empty overrides, empty copy leaves,
  future/default keys and unknown or malformed stored leaves fall back through one shared merge helper.
  Write schemas are strict and generated from copy defaults. Long leaves allow 1000, other leaves 300.
- GET returns overrides + defaults + updatedAt. PUT replaces provided branches, preserves omitted
  branches, upserts singleton 1, touches lastSavedAt transactionally and purges public content after
  persistence. Uses adminHandler session/origin checks and a literal config.path. Completeness tests
  include both new methods (30 admin method/path entries total).
- Plain seed guard counts site_settings and force clears it; the gated DB regression verifies both.
- Shared pure palette derivation uses bounded integer hue 0..359, default **73**. Python measured
  the original #d4ff3a hue as **73.0964 degrees**, hence the nearest integer rather than an arbitrary 75.
  All 360 hues produce lowercase six-digit hex, fixed background, tinted neutrals and vivid adjusted
  accents. Every hue passes text/bg, muted/bg, text/surface, onAccent/accent and accent/bg at 4.5:1.
  The site/admin build style values only from derived palette output; arbitrary CSS never comes from JSON.

### Public and admin behaviour

- Context hooks cover all public components; project/404 page copy and metadata above the provider
  use the same merged settings. Snapshot includes settings defaults; the client merges again for old
  snapshots/responses. HTML shell/head transform reads copy defaults, avoiding duplicate initial headings.
- Toggles omit grid, hero sphere, section canvases, marquee, cursor plate or name animation. Static
  skills remain when marquee is disabled; disabling cursor preview restores the normal project plate.
  Canvas reads derived accent/onAccent; hero supports sphere/ring/half-disc. Highlight uses plain
  case-insensitive index matching for only the first occurrence and respects empty/unmatched values.
- Site text is grouped with per-key/per-group reset, long textareas and default placeholders. Look
  has one range input, Reset tone, toggles, hero shape, highlight word, Reset look and a derived preview
  strip (accent, muted text, grid sample, dither swatch). Both use existing SaveBar, unsaved navigation
  guard, Saved toast and dotted field errors; save refreshes public content and summary caches.
- Contact form retains required/email/autocomplete/max-length semantics but validates locally with
  noValidate so browser-generated English does not bypass editable copy. Server field paths map to
  editable field messages; transport/rate-limit/unknown validation statuses use editable copy as well.

### Verification and regression evidence

- RED observed missing settings modules, then schema/API GREEN. Public settings tests first failed
  all three actual rendering assertions (heading/variable, toggles and empty highlight). Contact's new
  local-validation/status/noValidate regressions failed before implementation. Admin save and tone
  UI tests pass; tone tests replace the obsolete colour-picker/failing-contrast tests per user change.
- Latest **pnpm test**: **1164 passed, 219 skipped, zero failures**, 86 passed files / 13 skipped.
  JSON evidence: scratch `site-restyle-settings-unit.json`. Skips comprise **218 real-DB cases**
  plus the existing opt-in sentinel. Programmatic filename/assertion counts verify that split.
- **pnpm test:db** ran **once at the end**, after live smoke cleanup: **736 passed, 1 skipped,
  zero failures**, 30 API files, 172.62 seconds. This includes **218 DB cases + 518 API unit cases**;
  it is not 736 distinct database integration cases. All DB suites used the TEST branch guard.
- **pnpm typecheck**, **pnpm build** and **git diff --check** pass. Entry
  `dist/assets/index-CepfQy5u.js`: **495.33 kB**, gzip **150.85 kB**. CSS **96.42 kB**, gzip **16.90 kB**.
  No new dependency, lockfile, minimumReleaseAge, CSP, root admin theme or environment-file changes.
- Updated schema/client table inventory and DB-suite inventory expectations. The first all-tests run
  found cold lazy admin imports exceeding existing one/five-second waits; focused reproduction passed,
  then bounded 15-second waits / 20-second test budgets retained all real UI assertions. Subsequent
  complete test runs pass; this is test harness headroom, not a production behaviour workaround.

### Live verification (real TEST backend, no API fixtures)

- Fetched/check-out detached `41edd08` in scratch `pv2-verify`; retained its local port/browser edits,
  created no clone commits, and verified its active DB bindings equal the corresponding TEST bindings
  without printing values. Netlify on 8890, Vite on 5174, unchanged production CSP.
- Fresh temporary password login **204**. Settings PUT **200**, fresh admin GET **200**, public
  `/api/content` **200** reflected **Settings live verification** and **hue 240**. Chrome rendered that
  heading and root accent **#6565ff**, matching shared palette derivation. Authenticated Site text showed
  the saved heading; Look showed tone 240 and zero colour inputs.
- Screenshot captured and personally inspected (full page plus readable contact crop):
  `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/site-restyle-shots/settings-live-1440.png`.
  The blue canvas/highlight/rules and black-on-blue contact block are consistent; no obvious broken
  layout or illegible form label was seen. Machine evidence: adjacent `settings-live-result.json`.
- Restored exact original copy/theme overrides through PUT and verified a fresh GET equality before
  logout. Browser closed. Stopped clone-owned process tree **23196**; both ports returned **10061**
  (connection refused). Deleted temporary plaintext password and verified absence. Subsequent DB suite
  reset TEST only as its normal isolated fixture lifecycle. Production was untouched.

### Remaining constants / boundaries

- No uncentralised public English heading, button label, aria label, app validation/status message or
  metadata title/description remains in the inventoried paths. Internal Error messages are not rendered.
- Intentionally fixed: background per the updated brief, font/layout/spacing choices outside the
  requested tone/effects controls, technical metadata such as robots/schema.org attributes, route IDs,
  language code and decorative punctuation (arrows, slashes, automatic project numbering). Project
  URLs/host labels and all actual portfolio facts use the existing content editors, not copy settings.
- Initial static HTML uses bundled snapshot settings; live overrides appear when `/api/content`
  loads. Deployment still requires the reviewed migration in the deployment process; this task was
  authorised to apply it only to TEST. No push, production migration or deployment was performed.

## Admin redesign

### Delivery and review fixes

- Rebuilt the admin as a black work surface with Archivo headings/body, JetBrains Mono metadata,
  saved-tone accent, accent focus rings and grouped Content / Site / Inbox navigation. Portalled
  controls inherit the admin palette; public `.site-shell` styling remains independent. No dependency,
  lockfile, minimumReleaseAge, production environment or CSP changes.
- I1: shared `sanitizeOverrides` allowlists known valid stored copy/theme leaves. GET never exposes
  malformed branches, and PUT sanitizes the preserved branch before strict input validation. Invalid
  stored hue is dropped. Sanitizer lives outside the public settings module to keep it admin/API-only.
- M1–M4: 64 KiB JSON-body cap; Look saves only non-default overrides and resets remove keys;
  removed the always-Pass contrast list; public settings read runs inside Promise.all, falls back on
  table/read failure, and logs one generic warning per function instance.
- M5–M12: all 84 copy fields have checked human labels/location hints; effect labels explain each
  toggle; Site text uses its own Type icon; section ordinals are aria-hidden without changing their
  visible text; Look preview sits beside controls; error descriptions exist only when there is an
  error; content/settings merging is memoized, Home consumes resolved copy, and layout navigation
  reuses its resolved copy; removed the footer CSS double space; added stored-junk, prototype-key,
  malformed-JSON and request-size API regressions.
- Site text has group navigation with changed counts, search, per-field dots, field/group resets,
  default placeholders, long-field textareas and near-limit counters. Look has a 44px range control
  with the spectrum on its track, numeric hue/swatch, visual shape options, highlight word and a
  real Hero + project + Footer preview. Previews are inert and aria-hidden, never iframes.
- Dashboard adds shown/hidden project counts, unread messages, common-edit links and the real Hero.
  Lists retain keyboard/menu reorder behavior and expose up/down buttons without drag handles,
  visibility, project featured markers and available thumbnails. Failed local images are hidden in
  lists and use the real project plate in the admin preview. Profile has the five requested groups.
  Inbox retains two-pane list/detail, read/unread, archive/delete confirmation and Reply by email.
- Dirty nav dots and Ctrl/Cmd+S use the existing unsaved guard. Profile/settings save controls occupy
  a reserved shell footer below a scrolling main region, not an overlay. Drawer save controls remain
  inside their modal. Mobile navigation is a drawer; forms stack and controls have 44px tap areas.

### Verification

- Final `pnpm test`: **1184 passed, 219 skipped, zero failed**. All existing behavioral admin tests
  remain, with selectors updated where labels changed. Added tests cover junk/prototype GET/PUT,
  invalid JSON/cap, missing-table fallback/log-once, dirty dot/shortcut, copy inventory/search/count/
  reset/error references, sparse tone save/reset, live draft hue/toggle preview, missing-image
  fallback, dashboard visibility counts, distinct icon and stable merged settings on re-render.
  Existing inbox read/unread and retry/delete tests pass.
- `pnpm test:db` ran **once**, only via the guarded TEST runner: **744 passed, one skipped**,
  31 files. This comprises **218 database integration cases + 526 API unit cases**, not 744 DB-only
  cases. No production migration, seed or query was run; no manual seed was needed for live checks.
- `pnpm typecheck` and `pnpm build`: exit 0. Public entry `index-CnZRFeRk.js` **495.66 kB**,
  gzip **150.95 kB** (previous settings delivery 495.33 kB); admin remains lazy. Admin CSS is separate.
- Real Netlify TEST clone on 8890 / Vite 5174: fetched and checked out the implementation, preserving
  clone-only port/browser edits. Temporary-password login succeeded. Updated Site text and tone,
  saved, read back through authenticated GET, and verified the public heading and hue-200 accent
  `#3abdff` in Chrome. `pnpm e2e`: **2 passed, zero failed, 36.8 seconds**, including the existing
  project/contact/inbox round trip and the new settings/preview/public round trip.
- Chrome audit at 1440 and 390: no horizontal overflow, zero iframe previews, zero old blue text,
  Archivo body confirmed, and main-bottom equals save-footer-top (no overlap). Checked rendered
  admin text across all nine authenticated pages: minimum contrast **7.30:1**, zero failing pairs.
  Existing shared palette tests cover all 360 tones at >=4.5:1.
- Captured and personally inspected every admin page, correcting preview name clipping, broken
  local thumbnail/preview images, save-bar overlap, capture timing and drawer animation timing.
  Final files under `C:/Users/Yzn/AppData/Local/hermes/cache/scratch/site-restyle-shots/`:
  `admin-final-{dashboard,profile,projects,experience,education,skills,site-text,look,messages,login}-1440.png`,
  `admin-{dashboard,look,site-text}-390.png`, `admin-{look,site-text}-bottom-{1440,390}.png`,
  and `admin-drawer-390.png`. Baselines remain as `admin-before-*-1440.png`.
  Machine evidence: `admin-audit.json`, `admin-contrast.json`; gate output in scratch
  `admin-vitest.json`, `admin-test.log`, `admin-db.log`, `admin-build.log`, `admin-e2e.log`.
- Restored settings to empty overrides and read back both admin/public defaults (hue 73). Smoke
  project edits were restored and its contact message deleted. Stopped clone trees 1724 and 36472
  with Windows taskkill /T /F; final blocking socket probes returned **10061** on 8890 and 5174,
  both IPv4 and IPv6. Deleted the temporary plaintext password and removed its hash from clone .env;
  active clone DB variables were privately verified equal to TEST bindings. No secrets printed.
- No push or deployment. Nothing requested remains open; TEST image keys without local blob files
  are handled truthfully by the admin's failure fallbacks rather than invented image content.
