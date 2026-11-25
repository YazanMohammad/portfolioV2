import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { loginAttempts, messages } from "../db/schema";
import type { MessageInput } from "../shared";

// Contract §4: 5 failed logins per IP hash per 15 min; 3 messages per IP hash per hour.
const LOGIN_MAX_FAILURES = 5;
const LOGIN_WINDOW_MS = 15 * 60_000;
const MESSAGE_MAX = 3;
const MESSAGE_WINDOW_MS = 60 * 60_000;

// All times come from the `now` argument (the function's clock), never the database clock, so
// row timestamps and window checks always use the same clock. Values are bound parameters.
function ts(now: Date) {
  return sql`${now.toISOString()}::timestamptz`;
}

// Seconds until `oldest` leaves a window of `windowMs`, at least 1.
function secondsLeft(oldest: Date, windowMs: number, now: Date): number {
  return Math.max(1, Math.ceil((oldest.getTime() + windowMs - now.getTime()) / 1000));
}

export async function checkLoginAllowed(
  ipHash: string,
  now: Date = new Date(),
): Promise<{ allowed: true } | { allowed: false; retryAfter: number }> {
  const rows = await db
    .select({ createdAt: loginAttempts.createdAt })
    .from(loginAttempts)
    .where(and(
      eq(loginAttempts.ipHash, ipHash),
      eq(loginAttempts.success, false),
      sql`${loginAttempts.createdAt} > ${ts(now)} - interval '15 minutes'`,
    ))
    .orderBy(desc(loginAttempts.createdAt))
    .limit(LOGIN_MAX_FAILURES);
  if (rows.length < LOGIN_MAX_FAILURES) return { allowed: true };
  // Blocked until the 5th newest failure leaves the window; then fewer than 5 remain.
  return { allowed: false, retryAfter: secondsLeft(rows[LOGIN_MAX_FAILURES - 1].createdAt, LOGIN_WINDOW_MS, now) };
}

export async function recordLoginAttempt(ipHash: string, success: boolean, now: Date = new Date()): Promise<void> {
  const insert = db.insert(loginAttempts).values({ ipHash, success, createdAt: now });
  // Housekeeping: rows older than a day are never needed.
  const cleanup = db.delete(loginAttempts).where(sql`${loginAttempts.createdAt} < ${ts(now)} - interval '1 day'`);
  if (success) {
    const clear = db.delete(loginAttempts).where(and(eq(loginAttempts.ipHash, ipHash), eq(loginAttempts.success, false)));
    await db.batch([insert, clear, cleanup]);
  } else {
    await db.batch([insert, cleanup]);
  }
}

// Inserts the message only if this IP hash sent fewer than 3 in the last hour.
// The check and the insert are one statement. The advisory lock before it (same transaction)
// makes concurrent sends from one IP hash wait their turn, so a burst cannot all see count < 3.
export async function insertMessageIfAllowed(ipHash: string, input: MessageInput, now: Date = new Date()): Promise<boolean> {
  const [, inserted] = await db.batch([
    db.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${ipHash}::text, 0))`),
    db.execute(sql`
      INSERT INTO messages (name, email, subject, message, ip_hash, created_at)
      SELECT ${input.name}::text, ${input.email}::text, ${input.subject ?? null}::text, ${input.message}::text,
             ${ipHash}::text, ${ts(now)}
      WHERE (
        SELECT count(*) FROM messages
        WHERE ip_hash = ${ipHash}::text AND created_at > ${ts(now)} - interval '1 hour'
      ) < ${MESSAGE_MAX}
      RETURNING id`),
  ]);
  return inserted.rows.length > 0;
}

// Seconds until the oldest of the last 3 messages leaves the hour, at least 1.
export async function messageRetryAfter(ipHash: string, now: Date = new Date()): Promise<number> {
  const rows = await db
    .select({ createdAt: messages.createdAt })
    .from(messages)
    .where(and(eq(messages.ipHash, ipHash), sql`${messages.createdAt} > ${ts(now)} - interval '1 hour'`))
    .orderBy(desc(messages.createdAt))
    .limit(MESSAGE_MAX);
  if (rows.length < MESSAGE_MAX) return 1;
  return secondsLeft(rows[MESSAGE_MAX - 1].createdAt, MESSAGE_WINDOW_MS, now);
}
