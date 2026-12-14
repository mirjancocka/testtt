import "server-only";
import postgres from "postgres";
import { attachDatabasePool } from "@vercel/functions";

type Sql = ReturnType<typeof postgres>;

const globalForDb = globalThis as unknown as { __alsoleSql?: Sql };

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Shared Postgres client. Works with any Postgres (Supabase, Neon, self-hosted).
 * `prepare: false` keeps it compatible with transaction-mode poolers (Supabase :6543).
 */
export function db(): Sql {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!globalForDb.__alsoleSql) {
    globalForDb.__alsoleSql = postgres(process.env.DATABASE_URL, {
      max: Number(process.env.DATABASE_POOL_MAX ?? 5),
      prepare: false,
      idle_timeout: 20,
      // fail fast instead of hanging a page render (or a build worker) when the pooler is unreachable
      connect_timeout: 10,
      // recycle connections regularly so a half-finished one cannot hang around for ever
      max_lifetime: 60 * 5,
      onnotice: () => {},
    });
    // On Vercel (Fluid compute) keep the instance alive until queries finish and idle
    // connections are closed, instead of freezing it mid-query (which left pooler
    // connections stuck and the next requests waiting). No-op outside Vercel.
    attachDatabasePool(globalForDb.__alsoleSql);
  }
  return globalForDb.__alsoleSql;
}
