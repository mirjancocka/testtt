import "./zod";
import * as z from "zod";

export const serviceAreaSchema = z.object({
  name: z.string().trim().min(1).max(80),
  /** "22880" or a range "20095-20539" */
  postalCodes: z
    .array(z.string().regex(/^\d{5}(-\d{5})?$/).refine((c) => !c.includes("-") || c.slice(0, 5) <= c.slice(6), "Bereich: kleinere PLZ zuerst"))
    .max(50),
});

/** True when the code is listed or falls inside a listed range. */
export function areaCovers(area: ServiceArea, plz: string): boolean {
  return area.postalCodes.some((c) => (c.includes("-") ? plz >= c.slice(0, 5) && plz <= c.slice(6) : c === plz));
}

/** First matching area: list specific places before broad ranges. */
export function findArea(areas: ServiceArea[], plz: string): ServiceArea | undefined {
  return areas.find((a) => areaCovers(a, plz));
}

/** All Hamburg postcode ranges (Hamburg-Mitte to Harburg and Bergedorf). */
export const HAMBURG_AREA: ServiceArea = {
  name: "Hamburg (alle Stadtteile)",
  postalCodes: ["20095-20539", "21029-21039", "21073-21149", "22041-22769"],
};

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable();

export const settingsSchema = z.object({
  businessName: z.string().trim().min(1).max(80),
  legalName: optionalText(120),
  owner: optionalText(120),
  street: optionalText(120),
  postalCode: optionalText(10),
  city: optionalText(80),
  phone: optionalText(40),
  email: optionalText(120).refine((v) => v === null || z.string().email().safeParse(v).success, "Ungültige E-Mail"),
  whatsapp: optionalText(40),
  vatId: optionalText(40),
  register: optionalText(160),
  supervisoryAuthority: optionalText(200),
  openingHours: z.array(z.string().trim().min(1).max(80)).max(10),
  instagram: optionalText(200),
  facebook: optionalText(200),
  restaurantUrl: optionalText(200),
  googleProfileUrl: optionalText(300),
  notificationEmail: optionalText(120).refine(
    (v) => v === null || z.string().email().safeParse(v).success,
    "Ungültige E-Mail",
  ),
  minLeadDays: z.coerce.number().int().min(0).max(120),
  minGuests: z.coerce.number().int().min(1).max(500),
  serviceAreas: z.array(serviceAreaSchema).max(40),
  deliveryNote: z.string().trim().max(400),
});

export type Settings = z.infer<typeof settingsSchema>;
export type ServiceArea = z.infer<typeof serviceAreaSchema>;

/**
 * Defaults. Business facts that the owner has not supplied are null and are
 * hidden on the public site until filled in via Admin → Einstellungen.
 */
export const defaultSettings: Settings = {
  businessName: "Al Sole Catering",
  legalName: null,
  owner: null,
  street: null,
  postalCode: null,
  city: "Wedel",
  phone: null,
  email: null,
  whatsapp: null,
  vatId: null,
  register: null,
  supervisoryAuthority: null,
  openingHours: [],
  instagram: null,
  facebook: null,
  restaurantUrl: "https://alsole.de",
  googleProfileUrl: null,
  notificationEmail: null,
  minLeadDays: 5,
  minGuests: 10,
  serviceAreas: [
    { name: "Wedel", postalCodes: ["22880"] },
    { name: "Holm, Hetlingen & Haseldorfer Marsch", postalCodes: ["25488", "25491", "25489"] },
    { name: "Schenefeld & Halstenbek", postalCodes: ["22869", "25469"] },
    { name: "Pinneberg, Rellingen & Appen", postalCodes: ["25421", "25462", "25482"] },
    { name: "Uetersen & Moorrege", postalCodes: ["25436"] },
    { name: "Hamburg-Rissen, Sülldorf & Iserbrook", postalCodes: ["22559", "22589"] },
    { name: "Blankenese & Osdorf", postalCodes: ["22587", "22549"] },
    { name: "Nienstedten, Othmarschen & Groß Flottbek", postalCodes: ["22609", "22605", "22607"] },
    { name: "Altona & Ottensen", postalCodes: ["22763", "22765", "22767", "22761"] },
    { name: "Eidelstedt, Lurup & Bahrenfeld", postalCodes: ["22523", "22525", "22527", "22547"] },
    HAMBURG_AREA,
  ],
  deliveryNote:
    "Wir liefern in ganz Hamburg. Weitere Orte im Kreis Pinneberg beliefern wir auf Anfrage – schreiben Sie uns einfach Ihre Postleitzahl.",
};
