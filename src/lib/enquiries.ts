import "server-only";
import { randomInt } from "node:crypto";
import { db } from "./db";
import { sendMail } from "./email";
import { dateDe, siteUrl } from "./format";
import { getSettings, deliveryAreaFor } from "./settings";
import {
  BUDGETS,
  FORMATS,
  OCCASIONS,
  SERVICE_LEVELS,
  detailLines,
  earliestDate,
  type EnquiryDetails,
  labelFor,
  type ContactInput,
  type QuoteInput,
} from "./enquiry-schema";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newReference(now = new Date()) {
  let code = "";
  for (let i = 0; i < 5; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return `AS-${now.getFullYear()}-${code}`;
}

export type CreateResult =
  | { ok: true; reference: string; inDeliveryArea: boolean | null; shortNotice: boolean }
  | { ok: false; fieldErrors: Record<string, string> };

export async function createQuoteEnquiry(input: QuoteInput): Promise<CreateResult> {
  const settings = await getSettings();
  const today = earliestDate(0);
  if (input.eventDate < today) {
    return { ok: false, fieldErrors: { eventDate: "Das Datum liegt in der Vergangenheit." } };
  }
  const shortNotice = input.eventDate < earliestDate(settings.minLeadDays);
  // A party at Al Sole needs no delivery; otherwise the postcode decides.
  const atRestaurant = input.venue === "al-sole";
  const postalCode = atRestaurant ? (settings.postalCode ?? input.postalCode) : input.postalCode;
  const city = atRestaurant ? (settings.city ?? input.city) : input.city;
  const area = postalCode ? deliveryAreaFor(settings, postalCode) : null;
  const inDeliveryArea = atRestaurant || !postalCode ? null : area !== null;
  const details: EnquiryDetails = {
    eventType: input.eventType,
    eventEnd: input.eventEnd || undefined,
    venue: input.venue,
    street: atRestaurant ? undefined : input.street || undefined,
    scope: input.scope,
    drinks: input.drinks,
    equipment: input.equipment,
    staff: input.staff,
    allergens: input.allergens,
  };
  const sql = db();
  let pkg: { id: string; name: string } | undefined;
  if (input.packageSlug) {
    [pkg] = await sql<{ id: string; name: string }[]>`select id, name from packages where slug = ${input.packageSlug} and published`;
  }
  const reference = newReference();
  const [row] = await sql<{ id: string }[]>`
    insert into enquiries (reference, kind, occasion, event_date, event_time, guests, postal_code, city, in_delivery_area,
      service_level, formats, package_id, dietary_notes, budget, name, email, phone, company, message, details, consent_at)
    values (${reference}, 'quote', ${input.occasion}, ${input.eventDate}, ${input.eventTime || null}, ${input.guests},
      ${postalCode || null}, ${city || null}, ${inDeliveryArea}, ${input.serviceLevel}, ${input.formats},
      ${pkg?.id ?? null}, ${input.dietaryNotes || null}, ${input.budget || null}, ${input.name}, ${input.email},
      ${input.phone || null}, ${input.company || null}, ${input.message || null}, ${sql.json(details as never)}, now())
    returning id`;
  await sql`insert into enquiry_events (enquiry_id, type, detail) values (${row.id}, 'created', 'Anfrage über die Website')`;

  const lines = [
    `Anlass: ${labelFor(OCCASIONS, input.occasion)}`,
    `Datum: ${dateDe(input.eventDate)}${input.eventTime ? `, ${input.eventTime} Uhr` : ""}${shortNotice ? " (kurzfristig!)" : ""}`,
    `Gäste: ${input.guests}`,
    atRestaurant
      ? "Ort: im Al Sole"
      : postalCode
        ? `Ort: ${[input.street, `${postalCode} ${city}`.trim()].filter(Boolean).join(", ")}${area ? ` – Liefergebiet ${area}` : " – außerhalb des Standard-Liefergebiets"}`
        : "Ort: steht noch nicht fest",
    `Service: ${labelFor(SERVICE_LEVELS, input.serviceLevel)}`,
    input.formats.length ? `Formate: ${input.formats.map((f) => labelFor(FORMATS, f)).join(", ")}` : null,
    pkg ? `Menü: ${pkg.name}` : null,
    input.budget ? `Budget: ${labelFor(BUDGETS, input.budget)}` : null,
    ...detailLines({ ...details, venue: undefined, street: undefined }).map(([k, v]) => `${k}: ${v}`),
    input.dietaryNotes ? `Ernährung/Allergien: ${input.dietaryNotes}` : null,
    input.message ? `Nachricht: ${input.message}` : null,
  ].filter(Boolean) as string[];

  await notify(settings.notificationEmail ?? settings.email, reference, row.id, input, lines);
  await sendMail({
    to: input.email,
    subject: `Ihre Anfrage bei ${settings.businessName} (${reference})`,
    replyTo: settings.email ?? undefined,
    text: [
      `Guten Tag ${input.name},`,
      "",
      `vielen Dank für Ihre Anfrage. Wir haben sie unter der Nummer ${reference} erhalten und melden uns in der Regel innerhalb von einem Werktag mit Rückfragen oder einem Angebot.`,
      "",
      "Ihre Angaben:",
      ...lines.map((l) => `• ${l}`),
      "",
      "Ihre Anfrage ist unverbindlich. Erst mit Ihrer Bestätigung unseres Angebots wird eine Buchung daraus.",
      "",
      `Herzliche Grüße`,
      settings.businessName,
      settings.phone ? `Telefon ${settings.phone}` : null,
      siteUrl(),
    ]
      .filter((l) => l !== null)
      .join("\n"),
  });
  return { ok: true, reference, inDeliveryArea, shortNotice };
}

export async function createContactEnquiry(input: ContactInput): Promise<CreateResult> {
  const settings = await getSettings();
  const reference = newReference();
  const sql = db();
  const [row] = await sql<{ id: string }[]>`
    insert into enquiries (reference, kind, name, email, phone, company, message, consent_at)
    values (${reference}, 'contact', ${input.name}, ${input.email}, ${input.phone || null}, ${input.company || null}, ${input.message}, now())
    returning id`;
  await sql`insert into enquiry_events (enquiry_id, type, detail) values (${row.id}, 'created', 'Kontaktformular')`;
  await notify(settings.notificationEmail ?? settings.email, reference, row.id, input, [`Nachricht: ${input.message}`]);
  return { ok: true, reference, inDeliveryArea: null, shortNotice: false };
}

async function notify(
  to: string | null,
  reference: string,
  id: string,
  input: { name: string; email: string; phone?: string; company?: string },
  lines: string[],
) {
  if (!to) {
    console.info(`[mail] no notification address configured for enquiry ${reference}`);
    return;
  }
  await sendMail({
    to,
    replyTo: input.email,
    subject: `Neue Anfrage ${reference} von ${input.name}`,
    text: [
      `Neue Anfrage ${reference}`,
      "",
      `Name: ${input.name}`,
      input.company ? `Firma: ${input.company}` : null,
      `E-Mail: ${input.email}`,
      input.phone ? `Telefon: ${input.phone}` : null,
      "",
      ...lines,
      "",
      `Im Admin öffnen: ${siteUrl()}/admin/anfragen/${id}`,
    ]
      .filter((l) => l !== null)
      .join("\n"),
  });
}
