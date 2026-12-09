import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";

/**
 * Fixed-window rate limit backed by Postgres, so it holds across serverless
 * instances. Keys are hashed; raw IPs are never stored.
 */
export async function rateLimit(scope: string, identifier: string, limit: number, windowSeconds: number) {
  const bucket = `${scope}:${createHash("sha256").update(`${scope}|${identifier}|${process.env.SESSION_SECRET ?? ""}`).digest("hex").slice(0, 32)}`;
  const sql = db();
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from rate_limits
    where bucket = ${bucket} and created_at > now() - make_interval(secs => ${windowSeconds})`;
  if (count >= limit) return { ok: false as const };
  await sql`insert into rate_limits (bucket) values (${bucket})`;
  if (Math.random() < 0.02) {
    await sql`delete from rate_limits where created_at < now() - interval '1 day'`;
  }
  return { ok: true as const };
}

export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
