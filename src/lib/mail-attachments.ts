import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { currentBrochures } from "./brochures";
import { getDocument, sellerSnapshot } from "./documents";
import { offerBrochureFilename, renderOfferBrochure } from "./offer-brochure-pdf";
import type { Attachment } from "./email";
import { siteUrl } from "./format";
import { getPublishedPackages } from "./packages";

/** Uploads go through the server action body; Vercel caps a request at 4.5 MB. */
export const MAX_UPLOAD_BYTES = 3.5 * 1024 * 1024;

type Result = { ok: true; files: Attachment[] } | { ok: false; error: string };

/** Menu brochures picked in the send form. Only brochures that are still current can be attached. */
export async function brochureAttachments(slugs: string[]): Promise<Result> {
  if (!slugs.length) return { ok: true, files: [] };
  const available = currentBrochures(await getPublishedPackages());
  const files: Attachment[] = [];
  for (const slug of new Set(slugs)) {
    const b = available.find((x) => x.slug === slug);
    if (!b) return { ok: false, error: "Diese Broschüre ist nicht mehr aktuell. Bitte die Seite neu laden." };
    const content = await readPublicFile(b.href);
    if (!content) return { ok: false, error: `Broschüre „${b.name}“ konnte nicht geladen werden.` };
    files.push({ filename: path.basename(b.href), content, contentType: "application/pdf" });
  }
  return { ok: true, files };
}

/** The photo brochure made from the offer itself (its title, text, positions and prices). */
export async function offerBrochureAttachment(id: string): Promise<Result> {
  const doc = await getDocument(id);
  if (!doc || doc.row.kind !== "offer") return { ok: false, error: "Angebotsbroschüre nur für Angebote." };
  const pdf = await renderOfferBrochure(doc.row, await sellerSnapshot());
  return { ok: true, files: [{ filename: offerBrochureFilename(doc.row), content: Buffer.from(pdf), contentType: "application/pdf" }] };
}

/** A file from /public: from the deployment bundle, or else from the site itself. */
async function readPublicFile(href: string): Promise<Buffer | null> {
  if (!/^\/broschueren\/[a-z0-9-]+\.pdf$/.test(href)) return null;
  try {
    return await readFile(path.join(process.cwd(), "public", href));
  } catch {
    try {
      const res = await fetch(`${siteUrl()}${href}`, { cache: "no-store" });
      return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
}

/** PDFs uploaded in the send form (e.g. a custom offer). */
export async function uploadedPdfs(entries: FormDataEntryValue[]): Promise<Result> {
  const files: Attachment[] = [];
  let total = 0;
  for (const f of entries) {
    if (typeof f === "string" || f.size === 0) continue;
    total += f.size;
    if (total > MAX_UPLOAD_BYTES) return { ok: false, error: "Zusammen höchstens 3,5 MB." };
    const content = Buffer.from(await f.arrayBuffer());
    if (content.subarray(0, 5).toString("latin1") !== "%PDF-") return { ok: false, error: `„${f.name}“ ist keine PDF-Datei.` };
    const base = path.basename(f.name).replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N}._ -]+/gu, "").trim().slice(0, 80) || "Anhang";
    files.push({ filename: `${base}.pdf`, content, contentType: "application/pdf" });
  }
  if (files.length > 3) return { ok: false, error: "Höchstens 3 eigene PDFs." };
  return { ok: true, files };
}
