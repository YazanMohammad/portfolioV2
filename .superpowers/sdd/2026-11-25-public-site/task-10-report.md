# Task 10 — Project detail, Markdown and 404

- Base: `09e96f6`; implementation confined to the site worktree.
- Added `src/pages/site/Project.tsx`, `NotFound.tsx`, their tests, `src/components/site/Markdown.tsx` and its tests, and `src/styles/project.css`. Added mature `react-markdown@10.1.0` / `remark-gfm@4.0.1` dependencies and lock entries; release-age policy unchanged.
- Project reads the wouter `/projects/:slug` parameter and the existing content/project hooks. Successful responses provide one h1, React 19 title/description, conditional role/stack/safe links, `imageKey` through `fileUrl`, a reserved 16:10 picture, and nonempty Markdown only.
- Pending queries preserve snapshot title/summary/back link and expose `aria-busy`; an unmatched pending slug uses existing Work copy. 404 uses the shared NotFound view with project-specific copy. Other failures show the existing load-error text and back link without stale body content.
- Markdown keeps raw tags visible as text, leaves the default URL transform enabled, uses GFM, shifts h1–h3 to h2–h4, preserves h4–h6, protects anchors, and restricts images to HTTPS or a single encoded `/api/files/` key. Unsafe/empty/control-character/malformed/traversal sources are rejected. Defined code/table overflow containment is covered by style assertions.
- Existing SiteLayout has no `sections` prop. Both pages pass a profile-preserving content view with absent landing collections/about to derive only the real Contact anchor, and mount existing ContactSection through the supported contactForm slot. No About/Contact/layout/shared/docs/source-head/Work/Timeline/Skills files changed.
- Detail-only CSS permits variable document height so long Markdown cannot overlap the close; spacing/colour/radius stay on existing kit tokens.

## Verification

- RED observed: missing Markdown module; then unsafe images/unshifted headings/unprotected links; missing Project/NotFound modules; six project state/style assertions; and the variable-height regression assertion.
- GREEN: `pnpm test Markdown Project NotFound`: 24 tests in 3 files passed.
- Final `pnpm test`: **237 tests in 26 files passed**; `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.
- Source assertions cover absence of raw-HTML execution APIs/plugins in public production components/pages. Security tests cover malicious project links, raw script/image tags, default JavaScript URL filtering, restricted image origins/paths, and preserved alt text.

## Limits

- App routing intentionally deferred to assembly. The build verifies the current app entry; it does not yet include these unmounted route modules. Typecheck and DOM tests exercise the new modules directly.
- No browser visual/gate run or live API/backend test; no responsive layout-engine claim. CSS containment and reservation are assertion-tested, not screenshot-tested.
- Existing dependency deprecation notices appeared during installation; no install/build/test errors. No push and no subagents.
