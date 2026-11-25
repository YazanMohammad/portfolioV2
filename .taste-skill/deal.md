# Deal (public-site Task 3)

Kind: software. Run from the worktree root with the taste-skill scripts; first palette and first pairing taken, never violet.

| Part | Result |
|---|---|
| Hero | `collage` (UI collage cut by its frame), `--has ui`; text left, app window on a lit ground right |
| Palette | `blue-black-cornflower` (Night and sky blue): bg #0a0d14, surface #131824, ink #e9edf3, muted #8891a1, accent/action #5ab9fc, accent-ink/action-ink #0a0d14; inverse bg #e9edf3, inverse surface #d7dbe1, inverse ink #0a0d14, inverse muted #54575f |
| Type pairing | `instrument`: Instrument Sans (display 500, tracking -0.028em, -0.036em at hero size, stretch 96%, axes wdth 75..100 and wght 400..700) + DM Mono (400, 500) |
| Radius | `sharp` (a developer's page) |
| Nav | `nav-cards` (second deal, see below) |
| Footer | `footer-dark` (second deal) |
| Close | `close-type` |
| Rhythm | `space` |
| Buttons | `arrow` |
| Mark | `arc` |
| Moment | `letters-assemble` (scroll, statement; second deal) |
| Hero grounds/effects offered by deal | grounds topglow, dots, ruled; effect options grain-gradient, painterly-landscape, gradient-mesh, ruled-grounds; hero moment `cursor-spotlight` (not dealt as the page moment) |

## Re-deals and why (sections.md section 2)
- First one-liner: `nav-mega`, `footer-statement`, `close-type`, `space`, `arrow`, `arc`. `nav-mega` is for software with 6 to 12 feature pages (this is a one-page site with five links); `footer-statement` is a tech-only lit-ground slab. Both were dealt again from the same kind list without them: nav `nav-cards` (its panel cards are app fragments of the three projects, no photograph needed) and footer `footer-dark`. Close, rhythm, buttons and mark kept from the first deal.
- First moment: `counter-rolls` (needs two to four proof figures; the brief forbids metrics and counts). Dealt again: `letters-assemble`.

## Why the palette fits
Near-black ground with one sky-blue accent is the editor and terminal room an AI and software engineer works in, and the single cool accent keeps the page calm and technical rather than decorative.

## Fonts (self-hosted, contract section 9.8)
No fonts.googleapis.com link at runtime. WOFF2 latin subset in `public/fonts/` (fontsource builds of the Google Fonts files):
- `instrument-sans-latin-wdth-normal.woff2` (variable, wght 400..700, wdth 75..100)
- `dm-mono-latin-400-normal.woff2`
- `dm-mono-latin-500-normal.woff2`
`@font-face` rules and the dealt `:root` block are in `src/index.css` (`SITE TOKENS START/END`). Task 4 needs no font `<link>`; the kit stylesheet links stay as `public/assets/...` plain files. The kit's own preconnect/googleapis lines printed by `start.mjs css` are NOT used.

## Source commands
`deal.mjs --type software --has ui`, `start.mjs deal --page software --trade "software and AI engineering"`, `start.mjs css --palette blue-black-cornflower --type instrument --radius sharp`, the one-liner, `moments.mjs pick --page software --count 1 --fits section,statement`; histories in `.taste-skill/history.json` and `layout-history.json`.
