# Task 13 — Messages inbox

## Changes
- Added `mailto.ts`, `MessageList.tsx`, `MessageView.tsx`, `pages/admin/messages.tsx`, and their two requested test files; replaced only the Messages placeholder in `App.tsx`.
- Unread / All / Archived use the existing exact query hooks. Sorting is unread first, newest next, preserving input order for ties.
- Selection and strict numeric `?open=id` resolve across active and archived messages. A retained selected snapshot keeps the detail visible when marking read removes the row from Unread. Desktop has a two-column detail pane; phones use Sheet.
- The detail attempts auto-read once per open transition, including failed PATCH and effect replay. Explicit Mark unread does not trigger auto-read again. Read/unread and archive/unarchive use server responses; mutation errors retain the message. Delete requires AlertDialog confirmation and keeps the dialog open for retry on failure.
- Reply subjects use encodeURIComponent, preserve existing case-insensitive Re: prefixes, and fall back to `Re: your message`. Email is displayed as escaped text with an encoded mailto recipient. Message body is literal React text with whitespace-pre-wrap, never HTML.
- Existing `usePatchMessage` / `useDeleteMessage` already invalidate the messages prefix plus summary; no hook/shared/Profile/dashboard/list/form changes were needed. The App integration test observes the unread sidebar badge refresh.

## TDD / verification
- Loaded the TDD skill. Observed successive RED runs for missing mailto helper, missing page, missing selection/detail behavior, missing actions/Sheet, and missing App integration/lookup error handling; then GREEN runs.
- `pnpm test messages mailto`: 2 files, 20 tests passed (6 helper cases and 14 inbox tests), covering every brief-named behavior plus auto-read rejection, explicit mark-unread stability across rerender/reopen, stable ordering, retryable query/lookup/archive/delete errors, mobile Sheet, route integration, and sidebar refresh.
- `pnpm test`: 22 files, 277 tests passed.
- `pnpm typecheck`: passed.
- `pnpm build`: passed; Vite reports a non-blocking minified chunk above 500 kB (816.49 kB JS).
- `git diff --check`: passed.

## Limits / scope
- API calls are mocked at `@/lib/api`; no live backend or browser E2E claim.
- No dependencies, release-age settings, Profile/dashboard/list/form/shared files, or other worktrees changed. No push or subagents.
