import "server-only";
import { unstable_cache } from "next/cache";
import "./zod";
import * as z from "zod";
import { db, hasDatabase } from "./db";

export const PACKAGES_TAG = "packages";

export const CATEGORY_LABELS: Record<string, string> = {
  fingerfood: "Fingerfood",
  buffet: "Buffet",
  menue: "Menü",
  grill: "Grill & BBQ",
  office: "Büro & Lunch",
  dessert: "Desserts",
  getraenke: "Getränke",
};

export const DIETARY_LABELS: Record<string, string> = {
  "vegetarisch-moeglich": "vegetarisch möglich",
  "vegan-moeglich": "vegan möglich",
  vegetarisch: "vegetarisch",
  vegan: "vegan",
  "glutenfrei-moeglich": "glutenfrei möglich",
  "laktosefrei-moeglich": "laktosefrei möglich",
};

export type Package = {
  id: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  items: string[];
  dietary: string[];
  price_per_person_cents: number | null;
  min_guests: number | null;
  published: boolean;
  sort_order: number;
  updated_at: string;
};

export const packageSchema = z.object({
  name: z.string().trim().min(2, "Name fehlt").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Nur Kleinbuchstaben, Ziffern und Bindestriche"),
  category: z.enum(Object.keys(CATEGORY_LABELS) as [string, ...string[]]),
  summary: z.string().trim().max(400),
  items: z.array(z.string().trim().min(1).max(120)).max(30),
  dietary: z.array(z.enum(Object.keys(DIETARY_LABELS) as [string, ...string[]])).max(6),
  pricePerPersonCents: z.number().int().min(0).max(100000).nullable(),
  minGuests: z.number().int().min(1).max(2000).nullable(),
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(10000),
});
export type PackageInput = z.infer<typeof packageSchema>;


async function loadPublished(): Promise<Package[]> {
  return db()<Package[]>`
    select id, slug, name, category, summary, items, dietary, price_per_person_cents, min_guests, published, sort_order, updated_at
    from packages where published order by sort_order, name`;
}

const cachedPublished = unstable_cache(loadPublished, ["published-packages"], {
  tags: [PACKAGES_TAG],
  revalidate: 3600,
});

/** Errors are thrown inside the cache and caught outside, so a failed query is never cached as "no packages". */
export async function getPublishedPackages(): Promise<Package[]> {
  if (!hasDatabase()) return [];
  try {
    return await cachedPublished();
  } catch (err) {
    console.error("[packages] load failed:", (err as Error).message);
    return [];
  }
}

export async function getAllPackages(): Promise<Package[]> {
  return db()<Package[]>`
    select id, slug, name, category, summary, items, dietary, price_per_person_cents, min_guests, published, sort_order, updated_at
    from packages order by sort_order, name`;
}

export async function getPackage(id: string): Promise<Package | null> {
  const rows = await db()<Package[]>`
    select id, slug, name, category, summary, items, dietary, price_per_person_cents, min_guests, published, sort_order, updated_at
    from packages where id = ${id}`;
  return rows[0] ?? null;
}
