import "./zod";
import * as z from "zod";

export const OCCASIONS = [
  { value: "hochzeit", label: "Hochzeit" },
  { value: "firmenfeier", label: "Firmenfeier / Business-Event" },
  { value: "office-lunch", label: "Mittagessen im Büro" },
  { value: "geburtstag", label: "Geburtstag / Jubiläum" },
  { value: "familienfeier", label: "Familienfeier (Taufe, Kommunion, Konfirmation …)" },
  { value: "trauerfeier", label: "Trauerfeier" },
  { value: "sonstiges", label: "Etwas anderes" },
] as const;

export const FORMATS = [
  { value: "fingerfood", label: "Fingerfood" },
  { value: "buffet", label: "Buffet" },
  { value: "menue", label: "Gesetztes Menü" },
  { value: "grill", label: "Grill / BBQ" },
  { value: "office", label: "Lunch-Boxen / Büro" },
  { value: "dessert", label: "Desserts" },
] as const;

export const SERVICE_LEVELS = [
  { value: "lieferung", label: "Nur Lieferung", hint: "Wir liefern verzehrfertig, Sie richten an." },
  { value: "aufbau", label: "Lieferung mit Aufbau", hint: "Wir bauen Buffet oder Platten bei Ihnen auf." },
  { value: "service", label: "Mit Servicepersonal", hint: "Unser Team betreut Buffet oder serviert am Tisch." },
  { value: "unsicher", label: "Weiß ich noch nicht", hint: "Wir beraten Sie gern." },
] as const;

export const BUDGETS = [
  { value: "", label: "Keine Angabe" },
  { value: "bis-20", label: "bis 20 € pro Person" },
  { value: "20-35", label: "20–35 € pro Person" },
  { value: "35-60", label: "35–60 € pro Person" },
  { value: "ueber-60", label: "über 60 € pro Person" },
] as const;

const values = <T extends readonly { value: string }[]>(list: T) =>
  list.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]];

const phoneRegex = /^[+()\d\s/-]{6,30}$/;

export const contactFields = {
  name: z.string().trim().min(2, "Bitte geben Sie Ihren Namen an.").max(100),
  email: z.string().trim().toLowerCase().email("Bitte prüfen Sie Ihre E-Mail-Adresse.").max(160),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === "" || phoneRegex.test(v), "Bitte prüfen Sie die Telefonnummer.")
    .optional()
    .default(""),
  company: z.string().trim().max(120).optional().default(""),
  consent: z.literal(true, { error: "Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu." }),
  // spam traps: honeypot must stay empty, form must be open for a moment
  website: z.string().max(0).optional().default(""),
  startedAt: z.coerce.number().int().optional(),
};

export const quoteSchema = z.object({
  occasion: z.enum(values(OCCASIONS), { error: "Bitte wählen Sie einen Anlass." }),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Bitte wählen Sie ein Datum."),
  eventTime: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{2}:\d{2}$/.test(v), "Bitte prüfen Sie die Uhrzeit.")
    .optional()
    .default(""),
  guests: z.coerce
    .number({ error: "Bitte geben Sie die Gästezahl an." })
    .int("Bitte eine ganze Zahl.")
    .min(1, "Bitte geben Sie die Gästezahl an.")
    .max(2000, "Für sehr große Events schreiben Sie uns bitte direkt."),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Bitte eine fünfstellige Postleitzahl."),
  city: z.string().trim().max(80).optional().default(""),
  serviceLevel: z.enum(values(SERVICE_LEVELS), { error: "Bitte wählen Sie eine Option." }),
  formats: z.array(z.enum(values(FORMATS))).max(6).default([]),
  packageSlug: z.string().trim().max(80).optional().default(""),
  dietaryNotes: z.string().trim().max(1000).optional().default(""),
  budget: z.enum(values(BUDGETS)).optional().default(""),
  message: z.string().trim().max(3000).optional().default(""),
  ...contactFields,
});

export const contactSchema = z.object({
  message: z.string().trim().min(10, "Bitte schreiben Sie uns ein paar Worte.").max(3000),
  ...contactFields,
});

export type QuoteInput = z.infer<typeof quoteSchema>;
export type ContactInput = z.infer<typeof contactSchema>;

export function labelFor(list: readonly { value: string; label: string }[], value: string | null | undefined) {
  return list.find((o) => o.value === value)?.label ?? value ?? "";
}

/** Earliest bookable date as YYYY-MM-DD in Europe/Berlin. */
export function earliestDate(minLeadDays: number, now = new Date()): string {
  const d = new Date(now.getTime() + minLeadDays * 86400_000);
  return d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
}

export const STATUS_LABELS: Record<string, string> = {
  new: "Neu",
  contacted: "Kontaktiert",
  quoted: "Angebot gesendet",
  booked: "Gebucht",
  completed: "Erledigt",
  lost: "Nicht zustande gekommen",
  spam: "Spam",
};
