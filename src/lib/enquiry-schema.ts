import "./zod";
import * as z from "zod";

export const EVENT_TYPES = [
  { value: "privat", label: "Private Feier", hint: "Hochzeit, Geburtstag, Familienfest" },
  { value: "firma", label: "Firmen-Event", hint: "Firmenfeier, Meeting, Empfang, Büro-Lunch" },
] as const;

export const OCCASIONS = [
  { value: "hochzeit", label: "Hochzeit", type: "privat" },
  { value: "geburtstag", label: "Geburtstag / Jubiläum", type: "privat" },
  { value: "familienfeier", label: "Familienfeier (Taufe, Kommunion, Konfirmation …)", type: "privat" },
  { value: "gartenfest", label: "Gartenfest / Grillfest", type: "privat" },
  { value: "trauerfeier", label: "Trauerfeier", type: "privat" },
  { value: "firmenfeier", label: "Firmenfeier / Sommerfest / Weihnachtsfeier", type: "firma" },
  { value: "tagung", label: "Meeting, Tagung & Workshop", type: "firma" },
  { value: "empfang", label: "Empfang & Networking", type: "firma" },
  { value: "office-lunch", label: "Mittagessen im Büro", type: "firma" },
  { value: "sonstiges", label: "Etwas anderes", type: "beide" },
] as const;

export function occasionsFor(type: string) {
  return OCCASIONS.filter((o) => o.type === type || o.type === "beide");
}

export const FORMATS = [
  { value: "fingerfood", label: "Fingerfood", hint: "Kleine Happen im Stehen – für Empfang, Apéro und gesellige Runden." },
  { value: "buffet", label: "Buffet", hint: "Warm und kalt zum Selbstbedienen – locker und für jede Gästezahl." },
  { value: "menue", label: "Gesetztes Menü", hint: "Mehrere Gänge, am Tisch serviert – festlich und ruhig." },
  { value: "grill", label: "Grill / BBQ", hint: "Vom Grill, mit Salaten und Beilagen – ideal für draußen." },
  { value: "office", label: "Business-Lunch", hint: "Verzehrfertig geliefert für Meetings, Schulungen und Teams." },
  { value: "dessert", label: "Desserts", hint: "Süßes im Glas oder als Dessertbuffet." },
] as const;

/** How substantial the food should be. The wording adapts to the chosen format. */
export const SCOPES = [
  { value: "leicht", label: "Kleine Begleitung", hint: "Ein paar Häppchen oder ein leichter Gang – zum Empfang oder zwischendurch." },
  { value: "satt", label: "Vollwertige Mahlzeit", hint: "Alle Gäste werden richtig satt – mit Vorspeise, Hauptgang und Dessert." },
  { value: "gross", label: "Großzügig & festlich", hint: "Viel Auswahl über den ganzen Abend, gern mit mehreren Gängen und Extras." },
] as const;

export const DRINKS = [
  { value: "keine", label: "Keine Getränke", hint: "Getränke organisieren Sie selbst oder die Location." },
  { value: "alkoholfrei", label: "Wasser & Softdrinks" },
  { value: "kaffee", label: "Kaffee & Tee" },
  { value: "wein-bier", label: "Wein & Bier" },
  { value: "aperitivo", label: "Aperitivo", hint: "Prosecco, Aperol Spritz, Hugo – auch alkoholfrei." },
] as const;

export const EQUIPMENT = [
  { value: "geschirr", label: "Geschirr & Besteck" },
  { value: "glaeser", label: "Gläser" },
  { value: "warmhalten", label: "Warmhaltegeräte (Chafing Dishes)" },
  { value: "buffettische", label: "Buffettische" },
  { value: "stehtische", label: "Stehtische" },
  { value: "tischwaesche", label: "Tischwäsche" },
  { value: "deko", label: "Dekoration" },
] as const;

export const STAFF = [
  { value: "service", label: "Servicekräfte" },
  { value: "buffet", label: "Buffetbetreuung" },
  { value: "bar", label: "Bar / Getränkeausschank" },
] as const;

export const VENUES = [
  { value: "eigene", label: "Bei Ihnen", hint: "Zu Hause, im Büro, im Garten oder in Ihrer Location." },
  { value: "al-sole", label: "Bei uns im Al Sole", hint: "Feiern Sie in unseren Räumen am Wasser in Wedel." },
  { value: "offen", label: "Steht noch nicht fest", hint: "Kein Problem – wir planen gemeinsam." },
] as const;

/** The 14 allergens that must be declared under EU Regulation 1169/2011. */
export const ALLERGENS = [
  { value: "gluten", label: "Glutenhaltiges Getreide" },
  { value: "krebstiere", label: "Krebstiere" },
  { value: "eier", label: "Eier" },
  { value: "fisch", label: "Fisch" },
  { value: "erdnuesse", label: "Erdnüsse" },
  { value: "soja", label: "Soja" },
  { value: "milch", label: "Milch / Laktose" },
  { value: "schalenfruechte", label: "Schalenfrüchte (Nüsse)" },
  { value: "sellerie", label: "Sellerie" },
  { value: "senf", label: "Senf" },
  { value: "sesam", label: "Sesam" },
  { value: "sulfite", label: "Schwefeldioxid & Sulfite" },
  { value: "lupinen", label: "Lupinen" },
  { value: "weichtiere", label: "Weichtiere" },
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

const timeField = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{2}:\d{2}$/.test(v), "Bitte prüfen Sie die Uhrzeit.")
  .optional()
  .default("");

export const quoteSchema = z
  .object({
  eventType: z.enum(values(EVENT_TYPES), { error: "Bitte wählen Sie die Art Ihres Events." }).optional(),
  occasion: z.enum(values(OCCASIONS), { error: "Bitte wählen Sie einen Anlass." }),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Bitte wählen Sie ein Datum."),
  eventTime: timeField,
  guests: z.coerce
    .number({ error: "Bitte geben Sie die Gästezahl an." })
    .int("Bitte eine ganze Zahl.")
    .min(1, "Bitte geben Sie die Gästezahl an.")
    .max(2000, "Für sehr große Events schreiben Sie uns bitte direkt."),
  eventEnd: timeField,
  venue: z.enum(values(VENUES)).optional().default("eigene"),
  street: z.string().trim().max(120).optional().default(""),
  postalCode: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{5}$/.test(v), "Bitte eine fünfstellige Postleitzahl.")
    .optional()
    .default(""),
  city: z.string().trim().max(80).optional().default(""),
  serviceLevel: z.enum(values(SERVICE_LEVELS), { error: "Bitte wählen Sie eine Option." }),
  formats: z.array(z.enum(values(FORMATS))).max(6).default([]),
  scope: z.enum(values(SCOPES)).optional(),
  drinks: z.array(z.enum(values(DRINKS))).max(DRINKS.length).default([]),
  equipment: z.array(z.enum(values(EQUIPMENT))).max(EQUIPMENT.length).default([]),
  staff: z.array(z.enum(values(STAFF))).max(STAFF.length).default([]),
  allergens: z.array(z.enum(values(ALLERGENS))).max(ALLERGENS.length).default([]),
  packageSlug: z.string().trim().max(80).optional().default(""),
  dietaryNotes: z.string().trim().max(1000).optional().default(""),
  budget: z.enum(values(BUDGETS)).optional().default(""),
  message: z.string().trim().max(3000).optional().default(""),
  ...contactFields,
  })
  .superRefine((v, ctx) => {
    if (v.venue === "eigene" && !v.postalCode) {
      ctx.addIssue({ code: "custom", path: ["postalCode"], message: "Bitte eine fünfstellige Postleitzahl." });
    }
    if (v.eventType === "firma" && !v.company) {
      ctx.addIssue({ code: "custom", path: ["company"], message: "Bitte geben Sie den Firmennamen an." });
    }
    if (v.eventEnd && v.eventTime && v.eventEnd === v.eventTime) {
      ctx.addIssue({ code: "custom", path: ["eventEnd"], message: "Bitte prüfen Sie die Endzeit." });
    }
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

export function labelsFor(list: readonly { value: string; label: string }[], values: readonly string[] | null | undefined) {
  return (values ?? []).map((v) => labelFor(list, v)).join(", ");
}

/** Configurator answers stored in enquiries.details. */
export type EnquiryDetails = {
  eventType?: string;
  eventEnd?: string;
  venue?: string;
  street?: string;
  scope?: string;
  drinks?: string[];
  equipment?: string[];
  staff?: string[];
  allergens?: string[];
};

/** Human-readable lines for the configurator answers, shared by e-mails and admin. */
export function detailLines(d: EnquiryDetails): [string, string][] {
  const rows: [string, string | undefined][] = [
    ["Art", d.eventType ? labelFor(EVENT_TYPES, d.eventType) : undefined],
    ["Veranstaltungsort", d.venue ? labelFor(VENUES, d.venue) + (d.street ? ` – ${d.street}` : "") : undefined],
    ["Ende", d.eventEnd ? `${d.eventEnd} Uhr` : undefined],
    ["Umfang", d.scope ? labelFor(SCOPES, d.scope) : undefined],
    ["Getränke", d.drinks?.length ? labelsFor(DRINKS, d.drinks) : undefined],
    ["Ausstattung", d.equipment?.length ? labelsFor(EQUIPMENT, d.equipment) : undefined],
    ["Personal", d.staff?.length ? labelsFor(STAFF, d.staff) : undefined],
    ["Allergene", d.allergens?.length ? labelsFor(ALLERGENS, d.allergens) : undefined],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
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
