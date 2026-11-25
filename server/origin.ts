import { env } from "./env";
import { fail } from "./http";

// CSRF guard for admin writes. The Origin header must equal SITE_ORIGIN exactly: no prefix or
// case-insensitive match, so lookalikes such as "https://site.com.evil.com" and "null" fail.
// A missing header fails too. adminHandler does not call this for GET, HEAD or OPTIONS.
export function checkOrigin(req: Request): void {
  const origin = req.headers.get("Origin");
  if (origin === null || origin !== env("SITE_ORIGIN")) {
    throw fail("forbidden_origin", "Request origin not allowed.");
  }
}
