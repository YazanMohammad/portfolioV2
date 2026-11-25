# Task 9 — About and contact

## Delivered
- Added AboutSection: null for whitespace-only about, paragraph helper, existing PhotoSlot size="about", no caption.
- Added ContactSection as Footer.contactForm slot content. Footer retains its single heading/lead and footer.closing#contact anchor. Safe mailto link uses safeHref with allowMailto.
- Added ContactForm with native required/email/maxLength semantics. Lengths are read from the shared MessageInput schema; there is no duplicated client validation policy.
- Exact POST /api/messages payload, website="", absent empty subject; deferred success only after ok:true; success resets values. Synchronous ref lock prevents repeated submit/click events before React renders.
- API field errors have their own hidden-until-needed .field__error nodes, aria-describedby/aria-invalid and first-field focus. Unknown field errors use the status line. Rate limits/network/unconfirmed sends retain values and never announce success.
- Hidden honeypot wrapper/label with aria-hidden, tabIndex=-1 and autocomplete=off.

## Kit integration
Read the actual public/assets/system.js forms initializer and taste-skill references/system.md plus starter.html booking-form markup. The initializer selects only form.form and has no React opt-out attribute: merely removing data-endpoint would still mutate validation/status. The native React form therefore has the kit .form grid on an inner div, not on the form element. Fields, full-width field, button row, errors and status reuse the starter classes. A test executes the actual forms() function extracted from system.js against the rendered component, then verifies native validation remains enabled and React submit succeeds.

## Tests and verification
- TDD observed missing-component REDs for AboutSection, ContactForm and ContactSection; first happy-path GREEN, then behavioral RED (9 failures) for synchronous lock, errors, failed acknowledgements and hidden label, followed by GREEN.
- 17 task tests across 3 new test files: exact payload/empty subject, pending/disabled/success/reset, same-turn double clicks and repeated submit events, validation/focus, 429, raw/wrapped network failures, server errors, unknown fields, malformed success, native HTML semantics, honeypot accessibility, real kit initializer, About null/paragraph/monogram, footer-only composition and unsafe mail omission.
- Final pnpm test: 23 files, 213 tests passed, no failures or unhandled errors.
- pnpm typecheck and pnpm build: exit 0. No new dependencies; minimumReleaseAge unchanged.

## Integration limitations
App/SiteLayout/Footer changes were explicitly out of scope and remain untouched. Parent integration must render AboutSection after skills and pass <ContactSection profile={profile} /> into the existing Footer contactForm slot; never render ContactSection as a separate #contact section. Composition is covered in tests, but the current application build does not yet mount these components. No live backend POST or browser visual inspection was performed. No push.

## Fix round 1 (P2: ContactForm after unmount)
- `ContactForm.tsx`: `mounted` ref (set true/false in effect/cleanup); after the await, success and catch paths return before reset/setState/setStatus/focus when unmounted. Synchronous `locked` lock and `finally` unchanged.
- Tests added (RED first, 2 failing): no reset/console.error after unmount on success; no focus/console.error after unmount on failure.
