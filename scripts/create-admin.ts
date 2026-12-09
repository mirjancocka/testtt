/*
 * Creates (or resets) an admin account.
 * Usage: npm run admin:create -- --email owner@example.de --name "Maria Muster" [--role owner|staff]
 * The password is read from ADMIN_PASSWORD, or prompted for interactively.
 */
import { createInterface } from "node:readline/promises";
import bcrypt from "bcryptjs";
import postgres from "postgres";

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const name = arg("name")?.trim();
  const role = arg("role") ?? "owner";
  if (!email || !name || !["owner", "staff"].includes(role)) {
    throw new Error('Usage: npm run admin:create -- --email you@example.de --name "Your Name" [--role owner|staff]');
  }
  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    password = await rl.question("Passwort (mind. 12 Zeichen, Buchstaben und Ziffern): ");
    rl.close();
  }
  if (password.length < 12 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    throw new Error("Passwort zu schwach: mindestens 12 Zeichen mit Buchstaben und Ziffern.");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false });
  try {
    const hash = await bcrypt.hash(password, 12);
    await sql`
      insert into admin_users (email, name, role, password_hash) values (${email}, ${name}, ${role}, ${hash})
      on conflict (email) do update set name = excluded.name, role = excluded.role, password_hash = excluded.password_hash, active = true`;
    await sql`delete from admin_sessions where user_id = (select id from admin_users where email = ${email})`;
    console.log(`Admin account ready: ${email} (${role})`);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
