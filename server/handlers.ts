import type { Context } from "@netlify/functions";
import { handle } from "./http";
import { checkOrigin } from "./origin";
import { requireAdmin } from "./sessions";

const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// The one wrapper every admin function must use: `export default adminHandler(...)`.
// Writes: checkOrigin first (a foreign origin gets 403 even without a session), then requireAdmin.
// Reads: requireAdmin only. A renewed session cookie is added to the response, errors included.
export function adminHandler(fn: (req: Request, ctx: Context) => Promise<Response>) {
  return async (req: Request, ctx: Context): Promise<Response> => {
    let renewedCookie: string | null = null;
    const response = await handle(async (request, context) => {
      if (!READ_METHODS.has(request.method.toUpperCase())) checkOrigin(request);
      ({ renewedCookie } = await requireAdmin(request));
      return fn(request, context);
    })(req, ctx);
    return renewedCookie === null ? response : withSetCookie(response, renewedCookie);
  };
}

// Copy the headers: a handler's Response may have immutable headers.
function withSetCookie(response: Response, cookie: string): Response {
  const headers = new Headers(response.headers);
  headers.append("Set-Cookie", cookie);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
