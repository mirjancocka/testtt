import type { Package } from "./packages";
import index from "./brochures.json";

type Entry = { file: string; bytes: number; snapshot: Record<string, unknown> };
const BROCHURES = index as Record<string, Entry>;

const fields = (p: Pick<Package, "name" | "summary" | "items" | "dietary" | "price_per_person_cents" | "min_guests">) =>
  JSON.stringify([p.name, p.summary, p.items, p.dietary, p.price_per_person_cents, p.min_guests]);

/**
 * The PDF brochure for a menu, made by marketing/brochures/render.cjs. Only returned while the
 * menu still matches what the PDF shows: after a price or dish changes in the admin, the link
 * disappears until the brochures are rendered again, so no one downloads an old price.
 */
export function brochureFor(pkg: Package): { href: string; sizeKb: number } | null {
  const b = BROCHURES[pkg.slug];
  if (!b) return null;
  const s = b.snapshot as Parameters<typeof fields>[0];
  if (fields(s) !== fields(pkg)) return null;
  return { href: b.file, sizeKb: Math.round(b.bytes / 1024) };
}

/** Brochures that are current for the given menus, for attaching to e-mails. */
export function currentBrochures(packages: Package[]): Brochure[] {
  return packages.flatMap((p) => {
    const b = brochureFor(p);
    return b ? [{ id: p.id, slug: p.slug, name: p.name, ...b }] : [];
  });
}

export type Brochure = { id: string; slug: string; name: string; href: string; sizeKb: number };

/**
 * Brochures for the menus an offer is about: the menu the customer picked in the enquiry, and
 * every menu whose name appears in the offer's title or positions (adding a menu in the editor
 * writes its name as the first line of the position).
 */
export function brochuresForOffer(
  doc: { title: string; items: { description: string }[]; enquiry_package_id?: string | null },
  brochures: Brochure[],
): string[] {
  const text = [doc.title, ...doc.items.map((i) => i.description)].join("\n").toLowerCase();
  return brochures
    .filter((b) => b.id === doc.enquiry_package_id || text.includes(b.name.toLowerCase()))
    .map((b) => b.slug);
}
