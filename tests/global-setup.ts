import bcrypt from "bcryptjs";
import { testDb } from "./db";

export const OWNER = { email: "e2e-owner@example.test", password: "E2eOwnerPass123", name: "E2E Inhaber" };
export const STAFF = { email: "e2e-staff@example.test", password: "E2eStaffPass123", name: "E2E Team" };

export default async function globalSetup() {
  const sql = testDb();
  try {
    await sql`delete from rate_limits`;
    await sql`delete from documents where customer_email like '%@example.test'`;
    await sql`delete from enquiries where email like '%@example.test'`;
    await sql`delete from packages where slug like 'e2e-%'`;
    for (const [u, role] of [[OWNER, "owner"], [STAFF, "staff"]] as const) {
      const hash = await bcrypt.hash(u.password, 4);
      await sql`insert into admin_users (email, name, role, password_hash) values (${u.email}, ${u.name}, ${role}, ${hash})
        on conflict (email) do update set password_hash = excluded.password_hash, role = excluded.role, active = true`;
    }
  } finally {
    await sql.end();
  }
}
