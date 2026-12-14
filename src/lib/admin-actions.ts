"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import "./zod";
import * as z from "zod";
import {
  createSession,
  destroySession,
  hashPassword,
  requireUser,
  validatePasswordStrength,
  verifyCredentials,
} from "./auth";
import { db } from "./db";
import { STATUS_LABELS } from "./enquiry-schema";
import { submitToIndexNow } from "./indexnow";
import { PACKAGES_TAG, packageSchema } from "./packages";
import { createPaymentRequest, paymentsEnabled } from "./payments";
import { clientIp, rateLimit } from "./rate-limit";
import { SETTINGS_TAG, saveSettings } from "./settings";
import { settingsSchema } from "./settings-schema";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> } | undefined;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
const uuid = z.string().uuid();

/** Parses "1.234,50", "1234,5" or "1234.50" into cents. */
function euroToCents(v: string): number {
  const t = v.trim().replace(/\s|€/g, "");
  const normalized = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t;
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Math.round(Number(normalized) * 100) : NaN;
}

function zodErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[i.path.join(".")] ??= i.message;
  return out;
}

/* ---------- auth ---------- */

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").trim().toLowerCase();
  const password = str(fd, "password");
  if (!email || !password) return { message: "Bitte E-Mail und Passwort eingeben." };
  const h = await headers();
  const ipLimit = await rateLimit("login-ip", clientIp(h), 20, 900);
  const userLimit = await rateLimit("login-user", email, 8, 900);
  if (!ipLimit.ok || !userLimit.ok) return { message: "Zu viele Anmeldeversuche. Bitte warten Sie 15 Minuten." };
  const user = await verifyCredentials(email, password);
  if (!user) return { message: "E-Mail oder Passwort ist falsch." };
  await createSession(user.id);
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

/* ---------- enquiries ---------- */

const enquiryUpdate = z.object({
  id: uuid,
  status: z.enum(Object.keys(STATUS_LABELS) as [string, ...string[]]),
  internalNotes: z.string().max(10000),
  quotedAmount: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : euroToCents(v)))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v < 100_000_00), "Ungültiger Betrag"),
});

export async function updateEnquiryAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = enquiryUpdate.safeParse({
    id: str(fd, "id"),
    status: str(fd, "status"),
    internalNotes: str(fd, "internalNotes"),
    quotedAmount: str(fd, "quotedAmount"),
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  const { id, status, internalNotes, quotedAmount } = parsed.data;
  const sql = db();
  const [before] = await sql<{ status: string }[]>`select status from enquiries where id = ${id}`;
  if (!before) return { message: "Anfrage nicht gefunden." };
  await sql`update enquiries set status = ${status}, internal_notes = ${internalNotes}, quoted_amount_cents = ${quotedAmount}, updated_at = now() where id = ${id}`;
  if (before.status !== status) {
    await sql`insert into enquiry_events (enquiry_id, actor, type, detail) values (${id}, ${user.id}, 'status', ${`${STATUS_LABELS[before.status]} → ${STATUS_LABELS[status]}`})`;
  }
  revalidatePath(`/admin/anfragen/${id}`);
  revalidatePath("/admin");
  return { ok: true, message: "Gespeichert." };
}

export async function deleteEnquiryAction(fd: FormData) {
  await requireUser("owner");
  const id = uuid.parse(str(fd, "id"));
  await db()`delete from enquiries where id = ${id}`;
  revalidatePath("/admin/anfragen");
  redirect("/admin/anfragen?geloescht=1");
}

export async function createPaymentAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!paymentsEnabled()) return { message: "Online-Zahlung ist nicht eingerichtet (STRIPE_SECRET_KEY fehlt)." };
  const parsed = z
    .object({
      id: uuid,
      description: z.string().trim().min(3, "Beschreibung fehlt").max(120),
      amount: z
        .string()
        .trim()
        .transform(euroToCents)
        .refine((v) => Number.isFinite(v) && v >= 50 && v <= 50_000_00, "Betrag zwischen 0,50 € und 50.000 €"),
    })
    .safeParse({ id: str(fd, "id"), description: str(fd, "description"), amount: str(fd, "amount") });
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  const p = await createPaymentRequest(parsed.data.id, parsed.data.description, parsed.data.amount);
  await db()`insert into enquiry_events (enquiry_id, actor, type, detail) values (${parsed.data.id}, ${user.id}, 'payment', ${`Zahlungslink erstellt: ${p.description}`})`;
  revalidatePath(`/admin/anfragen/${parsed.data.id}`);
  return { ok: true, message: "Zahlungslink erstellt." };
}

export async function cancelPaymentAction(fd: FormData) {
  await requireUser();
  const id = uuid.parse(str(fd, "paymentId"));
  const [row] = await db()<{ enquiry_id: string }[]>`
    update payments set status = 'cancelled', updated_at = now() where id = ${id} and status in ('open','failed') returning enquiry_id`;
  if (row) revalidatePath(`/admin/anfragen/${row.enquiry_id}`);
}

/* ---------- packages ---------- */

function parsePackage(fd: FormData) {
  const price = str(fd, "price").trim();
  const minGuests = str(fd, "minGuests").trim();
  return packageSchema.safeParse({
    name: str(fd, "name"),
    slug: str(fd, "slug"),
    category: str(fd, "category"),
    summary: str(fd, "summary"),
    items: lines(str(fd, "items")),
    dietary: fd.getAll("dietary").map(String),
    pricePerPersonCents: price === "" ? null : euroToCents(price),
    minGuests: minGuests === "" ? null : Number(minGuests),
    published: fd.get("published") === "on",
    sortOrder: Number(str(fd, "sortOrder") || 0),
  });
}

function revalidatePackages() {
  revalidateTag(PACKAGES_TAG);
  revalidatePath("/", "layout");
  // prices and menus changed: let Bing & co. re-read the pages that show them
  after(() => submitToIndexNow(["/menues", "/catering-kosten"]));
}

export async function savePackageAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const parsed = parsePackage(fd);
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  const p = parsed.data;
  const id = str(fd, "id");
  const sql = db();
  try {
    if (id) {
      uuid.parse(id);
      await sql`update packages set name = ${p.name}, slug = ${p.slug}, category = ${p.category}, summary = ${p.summary},
        items = ${p.items}, dietary = ${p.dietary}, price_per_person_cents = ${p.pricePerPersonCents}, min_guests = ${p.minGuests},
        published = ${p.published}, sort_order = ${p.sortOrder}, updated_at = now() where id = ${id}`;
    } else {
      await sql`insert into packages (name, slug, category, summary, items, dietary, price_per_person_cents, min_guests, published, sort_order)
        values (${p.name}, ${p.slug}, ${p.category}, ${p.summary}, ${p.items}, ${p.dietary}, ${p.pricePerPersonCents}, ${p.minGuests}, ${p.published}, ${p.sortOrder})`;
    }
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return { errors: { slug: "Diese Kurzbezeichnung ist schon vergeben." }, message: "Bitte Eingaben prüfen." };
    throw err;
  }
  revalidatePackages();
  redirect("/admin/menues?gespeichert=1");
}

export async function deletePackageAction(fd: FormData) {
  await requireUser();
  const id = uuid.parse(str(fd, "id"));
  await db()`delete from packages where id = ${id}`;
  revalidatePackages();
  redirect("/admin/menues?geloescht=1");
}

export async function togglePackageAction(fd: FormData) {
  await requireUser();
  const id = uuid.parse(str(fd, "id"));
  await db()`update packages set published = not published, updated_at = now() where id = ${id}`;
  revalidatePackages();
  revalidatePath("/admin/menues");
}

/* ---------- settings ---------- */

export async function saveSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  const areas = lines(str(fd, "serviceAreas")).map((line) => {
    const [name, codes = ""] = line.split(":");
    return { name: name.trim(), postalCodes: codes.split(/[,\s]+/).map((c) => c.trim()).filter(Boolean) };
  });
  const parsed = settingsSchema.safeParse({
    businessName: str(fd, "businessName"),
    legalName: str(fd, "legalName"),
    owner: str(fd, "owner"),
    street: str(fd, "street"),
    postalCode: str(fd, "postalCode"),
    city: str(fd, "city"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    whatsapp: str(fd, "whatsapp"),
    vatId: str(fd, "vatId"),
    register: str(fd, "register"),
    supervisoryAuthority: str(fd, "supervisoryAuthority"),
    openingHours: lines(str(fd, "openingHours")),
    instagram: str(fd, "instagram"),
    facebook: str(fd, "facebook"),
    restaurantUrl: str(fd, "restaurantUrl"),
    googleProfileUrl: str(fd, "googleProfileUrl"),
    notificationEmail: str(fd, "notificationEmail"),
    minLeadDays: str(fd, "minLeadDays"),
    minGuests: str(fd, "minGuests"),
    serviceAreas: areas,
    deliveryNote: str(fd, "deliveryNote"),
  });
  if (!parsed.success) {
    const errors = zodErrors(parsed.error);
    if (Object.keys(errors).some((k) => k.startsWith("serviceAreas"))) {
      errors.serviceAreas = "Format je Zeile: Name: 22880, 22869 (fünfstellige PLZ oder Bereich wie 20095-20539)";
    }
    return { errors, message: "Bitte Eingaben prüfen." };
  }
  const links = { instagram: parsed.data.instagram, facebook: parsed.data.facebook, restaurantUrl: parsed.data.restaurantUrl, googleProfileUrl: parsed.data.googleProfileUrl };
  for (const [field, url] of Object.entries(links)) {
    if (url && !/^https:\/\//.test(url)) return { errors: { [field]: "Links müssen mit https:// beginnen" }, message: "Bitte Eingaben prüfen." };
  }
  await saveSettings(parsed.data);
  revalidateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  after(() => submitToIndexNow(["/", "/kontakt", "/impressum", "/liefergebiet"]));
  return { ok: true, message: "Einstellungen gespeichert. Die Website ist aktualisiert." };
}

export async function purgeOldEnquiriesAction(_: FormState): Promise<FormState> {
  await requireUser("owner");
  void _;
  const rows = await db()`
    delete from enquiries
    where status in ('new','contacted','quoted','lost','spam')
      and updated_at < now() - interval '24 months'
    returning id`;
  await db()`delete from rate_limits where created_at < now() - interval '1 day'`;
  await db()`delete from admin_sessions where expires_at < now()`;
  revalidatePath("/admin/anfragen");
  return { ok: true, message: `${rows.length} alte Anfrage(n) gelöscht.` };
}

/* ---------- users ---------- */

export async function createUserAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Name fehlt").max(80),
      email: z.string().trim().toLowerCase().email("Ungültige E-Mail"),
      role: z.enum(["owner", "staff"]),
      password: z.string(),
    })
    .safeParse({ name: str(fd, "name"), email: str(fd, "email"), role: str(fd, "role"), password: str(fd, "password") });
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  const weak = validatePasswordStrength(parsed.data.password);
  if (weak) return { errors: { password: weak }, message: "Bitte Eingaben prüfen." };
  try {
    await db()`insert into admin_users (name, email, role, password_hash)
      values (${parsed.data.name}, ${parsed.data.email}, ${parsed.data.role}, ${await hashPassword(parsed.data.password)})`;
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return { errors: { email: "Diese E-Mail ist schon vergeben." }, message: "Bitte Eingaben prüfen." };
    throw err;
  }
  revalidatePath("/admin/benutzer");
  return { ok: true, message: "Benutzer angelegt." };
}

export async function toggleUserAction(fd: FormData) {
  const me = await requireUser("owner");
  const id = uuid.parse(str(fd, "id"));
  if (id === me.id) return;
  const sql = db();
  const [{ owners }] = await sql<{ owners: number }[]>`select count(*)::int as owners from admin_users where role = 'owner' and active and id <> ${id}`;
  const [target] = await sql<{ role: string; active: boolean }[]>`select role, active from admin_users where id = ${id}`;
  if (!target) return;
  if (target.role === "owner" && target.active && owners === 0) return;
  await sql`update admin_users set active = not active where id = ${id}`;
  await sql`delete from admin_sessions where user_id = ${id}`;
  revalidatePath("/admin/benutzer");
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireUser();
  const current = str(fd, "current");
  const next = str(fd, "next");
  if (next !== str(fd, "confirm")) return { errors: { confirm: "Die Passwörter stimmen nicht überein." } };
  const weak = validatePasswordStrength(next);
  if (weak) return { errors: { next: weak } };
  const ok = await verifyCredentials(me.email, current);
  if (!ok) return { errors: { current: "Das aktuelle Passwort ist falsch." } };
  const sql = db();
  await sql`update admin_users set password_hash = ${await hashPassword(next)} where id = ${me.id}`;
  await sql`delete from admin_sessions where user_id = ${me.id}`;
  await createSession(me.id);
  return { ok: true, message: "Passwort geändert. Andere Sitzungen wurden abgemeldet." };
}

export async function setUserPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  const id = uuid.parse(str(fd, "id"));
  const password = str(fd, "password");
  const weak = validatePasswordStrength(password);
  if (weak) return { errors: { password: weak } };
  const sql = db();
  await sql`update admin_users set password_hash = ${await hashPassword(password)} where id = ${id}`;
  await sql`delete from admin_sessions where user_id = ${id}`;
  return { ok: true, message: "Neues Passwort gesetzt." };
}
