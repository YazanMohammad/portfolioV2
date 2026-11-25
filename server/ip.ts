import crypto from "node:crypto";
import { isIP } from "node:net";
import { env } from "./env";

const MIN_KEY_BYTES = 32;
// Every request without a usable IP shares this one bucket, so it is rate limited too.
const UNKNOWN = "unknown";

function cleanIp(value: string | null | undefined): string | null {
  const ip = value?.trim().toLowerCase();
  return ip && isIP(ip) ? ip : null;
}

// Behind Netlify, context.ip is set by the platform. The x-nf-client-connection-ip header is the
// fallback. x-forwarded-for is never read: a client can set it to anything.
export function clientIp(req: Request, ctx?: { ip?: string }): string | null {
  return cleanIp(ctx?.ip) ?? cleanIp(req.headers.get("x-nf-client-connection-ip"));
}

function hashKey(): Buffer {
  const key = Buffer.from(env("SESSION_SECRET"), "base64");
  if (key.length < MIN_KEY_BYTES) throw new Error("SESSION_SECRET must be at least 32 bytes (base64)");
  return key;
}

// HMAC-SHA256 hex of the IP, keyed with SESSION_SECRET. Raw IPs are never stored.
export function hashIp(ip: string | null): string {
  return crypto.createHmac("sha256", hashKey()).update(ip ?? UNKNOWN).digest("hex");
}
