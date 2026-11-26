# Public portfolio — editorial preview

## Before
The old page looks assembled rather than composed: the same dark inset panels hold projects, experience, skills and a placeholder portrait, with blue chips and filled buttons repeated across them. A fake browser window repeats the project index already shown below. Tiny sans-serif headings, equal card columns, icon tiles and oversized empty screen-height sections flatten the hierarchy; the phone version merely stacks the kit, keeping its dead space and dense panels. The result says software template before it says Yazan.

## Direction and boundaries
The user chose editorial; this branch is the copy/design preview. Use the existing React architecture and API/snapshot queries. No new dependencies, database, environment, admin component or admin palette changes. Reject the kit/card approach: removing it is the point of this redesign. The user brief overrides the taste skill's kit, randomized deal, screen heights and moments.

## System
Paper #f4f1ea, ink #24221f, muted #625c54, rule #c6beb1, accent #a33424. One accent, used for small section numbers, selected words and focus. Instrument Serif regular and italic (local latin WOFF2, OFL 1.1), with the existing Instrument Sans. No additional mono face on public pages. Base 18px; modular scale 1.25 (14.4 / 18 / 22.5 / 28.125 / 35.156 / 43.945 / 54.932 / 68.665), fluid display 64–144px. Tight display leading .95, body 1.65. Twelve columns, 24px gutters, 64px desktop edges capped at 1312px; 24px phone edges. Desktop section label occupies columns 1–3 and content 4–12. Phone stacks without fixed heights.

## Page composition
- Masthead: name left, restrained anchor index right. Phone has a real React-controlled menu, 44px targets; skip link first.
- Hero: oversized name as the display headline, with AI Engineer in the margin and short first-person introduction below to the right. A thin rule, location note and underlined work/CV links ground the composition. One short CSS entrance only, disabled under reduced motion.
- Work: magazine contents with 01/02/03 in the margin, large linked project titles, plain summary and uppercase technology list. Each row has an uploaded image or a unique title-based typeset plate, never a fake app UI. Alternate plate alignments within a consistent grid, not card tiles.
- Experience / education: open ruled rows; dates in a margin, role and institution in the main column. AI Engineer has no employer or dates. Do not display education GPA/metrics.
- Skills: grouped typeset list, no icons or levels.
- About: short readable text column; only show a portrait if actually supplied.
- Contact: large serif invitation paired with the existing React form. Visible labels, plain ruled fields, ink submit button, email link. Footer colophon credits the two faces.
- Detail: large serif article heading and summary, ruled facts, image when supplied, 65ch Markdown body. Useful snapshot title on API failure; keep retry and error semantics.

## Checks
Test-first editorial contracts and preserve behavior tests. Run pnpm test, typecheck and build; inspect all requested viewports and project pages twice. Browser checks include overflow, tap sizes, reduced motion, nav, focus and contrast. Keep production CSP and SEO pipeline. Record every copy change and all evidence in report.md.
