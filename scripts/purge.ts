/* Retention clean-up, suitable for a daily cron: npm run db:purge */
import postgres from "postgres";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false });
  try {
    const old = await sql`delete from enquiries where status in ('new','contacted','quoted','lost','spam') and updated_at < now() - interval '24 months' returning id`;
    const rl = await sql`delete from rate_limits where created_at < now() - interval '1 day' returning id`;
    const ss = await sql`delete from admin_sessions where expires_at < now() returning token_hash`;
    console.log(`deleted: ${old.length} enquiries, ${rl.length} rate-limit rows, ${ss.length} sessions`);
  } finally {
    await sql.end();
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
