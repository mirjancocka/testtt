import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

export const SESSION_COOKIE = "alsole_admin";
const SESSION_DAYS = 7;

export type Role = "owner" | "staff";
export type AdminUser = { id: string; email: string; name: string; role: Role };

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 12) return "Das Passwort muss mindestens 12 Zeichen lang sein.";
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) return "Bitte Buchstaben und Ziffern verwenden.";
  return null;
}

// Pre-computed hash used to keep timing similar when the e-mail is unknown.
const DUMMY_HASH = "$2b$12$zMCitw55uW4OWWDiHf3uPeWhqtqw9ZNBRpjtQIIFWvtKLHuhV4Ysa";

export async function verifyCredentials(email: string, password: string): Promise<AdminUser | null> {
  const rows = await db()<(AdminUser & { password_hash: string; active: boolean })[]>`
    select id, email, name, role, password_hash, active from admin_users where lower(email) = lower(${email})`;
  const user = rows[0];
  const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok || !user.active) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  const sql = db();
  await sql`insert into admin_sessions (token_hash, user_id, expires_at) values (${sha256(token)}, ${userId}, ${expires})`;
  await sql`update admin_users set last_login_at = now() where id = ${userId}`;
  await sql`delete from admin_sessions where expires_at < now()`;
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db()`delete from admin_sessions where token_hash = ${sha256(token)}`;
  jar.delete(SESSION_COOKIE);
}

/** Cached per request: the admin layout and the page share one session lookup. */
export const currentUser = cache(async function currentUser(): Promise<AdminUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db()<AdminUser[]>`
    select u.id, u.email, u.name, u.role from admin_sessions s
    join admin_users u on u.id = s.user_id
    where s.token_hash = ${sha256(token)} and s.expires_at > now() and u.active`;
  return rows[0] ?? null;
});

/** Use at the top of every admin page and server action. */
export async function requireUser(role?: Role): Promise<AdminUser> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  if (role === "owner" && user.role !== "owner") redirect("/admin?fehler=berechtigung");
  return user;
}
