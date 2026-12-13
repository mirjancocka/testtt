import "server-only";
import "./zod";
import * as z from "zod";
import { db, hasDatabase } from "./db";

const text = (max: number) => z.string().trim().max(max);

/**
 * Editable texts of the confirmation e-mail a customer receives after sending
 * the quote form (settings key "mailTemplates"). Placeholders: {name}, {vorname}, {nummer}.
 */
export const mailTemplatesSchema = z.object({
  confirmSubject: text(160).min(3, "Bitte einen Betreff eingeben"),
  confirmHeading: text(120),
  confirmGreeting: text(120),
  confirmIntro: text(2000).min(3, "Bitte einen Text eingeben"),
  confirmShowDetails: z.boolean(),
  confirmOutro: text(2000),
  confirmButtonLabel: text(60),
  confirmButtonUrl: text(300).refine((v) => v === "" || /^(https?:\/\/|\/)/.test(v), "Bitte eine Adresse mit https:// oder / am Anfang"),
  signatureGreeting: text(80),
  signatureName: text(120),
});
export type MailTemplates = z.infer<typeof mailTemplatesSchema>;

export const defaultMailTemplates: MailTemplates = {
  confirmSubject: "Ihre Anfrage bei Al Sole Catering ({nummer})",
  confirmHeading: "Vielen Dank für Ihre Anfrage!",
  confirmGreeting: "Guten Tag {name},",
  confirmIntro:
    "schön, dass Sie an uns gedacht haben! Wir haben Ihre Anfrage erhalten und melden uns in der Regel innerhalb von einem Werktag mit Rückfragen oder einem persönlichen Angebot.",
  confirmShowDetails: true,
  confirmOutro: "Ihre Anfrage ist unverbindlich. Erst mit Ihrer Bestätigung unseres Angebots wird eine Buchung daraus. Haben Sie noch Fragen? Antworten Sie einfach auf diese E-Mail oder rufen Sie uns an.",
  confirmButtonLabel: "Unsere Menüs ansehen",
  confirmButtonUrl: "/menues",
  signatureGreeting: "Herzliche Grüße",
  signatureName: "",
};

export async function getMailTemplates(): Promise<MailTemplates> {
  if (!hasDatabase()) return defaultMailTemplates;
  const rows = await db()<{ value: object }[]>`select value from settings where key = 'mailTemplates'`;
  const parsed = mailTemplatesSchema.safeParse({ ...defaultMailTemplates, ...(rows[0]?.value ?? {}) });
  return parsed.success ? parsed.data : defaultMailTemplates;
}

export async function saveMailTemplates(value: MailTemplates) {
  await db()`
    insert into settings (key, value, updated_at) values ('mailTemplates', ${db().json(value as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

export function fillPlaceholders(text: string, v: { name: string; reference: string }): string {
  const first = v.name.trim().split(/\s+/)[0] ?? v.name;
  return text.replaceAll("{name}", v.name).replaceAll("{vorname}", first).replaceAll("{nummer}", v.reference);
}
