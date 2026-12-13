import "server-only";
import postgres from "postgres";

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
      onnotice: () => {},
    });
  }
  return globalForDb.__alsoleSql;
}
