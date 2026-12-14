import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { euroDe } from "./document-math";
import { renderDocumentPdf, pdfFilename } from "./document-pdf";
import { documentLink, getDocument, logDocEvent, replacedInvoiceStorno, sellerSnapshot, type DocumentRow } from "./documents";
import { deliverMail } from "./email";
import { siteUrl } from "./format";
import { paymentsEnabled } from "./payments";
import { getSettings } from "./settings";

const fmt = (iso: string | null) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("de-DE") : "");

export async function defaultMail(doc: DocumentRow) {
  const [s, replaced] = await Promise.all([getSettings(), replacedInvoiceStorno(doc)]);
  const isOffer = doc.kind === "offer";
  const storno = doc.title.startsWith("Stornorechnung");
  const label = isOffer ? "Angebot" : storno ? "Stornorechnung" : "Rechnung";
  const subject = `Ihr${isOffer ? "" : "e"} ${label} ${doc.number ?? ""} von ${s.businessName}`.replace(/\s+/g, " ").trim();
  const lines = [
    `Guten Tag ${doc.customer_name},`,
    "",
    isOffer
      ? `vielen Dank für Ihre Anfrage. Anbei erhalten Sie unser Angebot ${doc.number ?? ""} über ${euroDe(doc.gross_cents)}${doc.valid_until ? ` (gültig bis ${fmt(doc.valid_until)})` : ""}.`
      : storno
        ? `anbei erhalten Sie die Stornorechnung ${doc.number ?? ""}.`
        : replaced
          ? `wie besprochen erhalten Sie anbei die korrigierte Rechnung ${doc.number ?? ""} über ${euroDe(doc.gross_cents)}${doc.due_date ? `, zahlbar bis ${fmt(doc.due_date)}` : ""}. Sie ersetzt die Rechnung ${doc.source_number ?? ""}; die zugehörige Stornorechnung ${replaced.number ?? ""} liegt ebenfalls bei. Bitte zahlen Sie nur den Betrag der neuen Rechnung.`
          : `anbei erhalten Sie unsere Rechnung ${doc.number ?? ""} über ${euroDe(doc.gross_cents)}${doc.due_date ? `, zahlbar bis ${fmt(doc.due_date)}` : ""}.`,
    "",
    isOffer ? "Sie können das Angebot auch online ansehen und mit einem Klick annehmen:" : "Online ansehen und herunterladen:",
    "{link}",
    "",
    "Bei Fragen sind wir gern für Sie da.",
    "",
    "Mit freundlichen Grüßen",
    s.owner ? `${s.owner}, ${s.businessName}` : s.businessName,
    [s.phone, s.email].filter(Boolean).join(" · "),
  ];
  return { subject, text: lines.join("\n").trimEnd() };
}

async function ensurePaymentLink(doc: DocumentRow): Promise<string | null> {
  if (!paymentsEnabled() || doc.kind !== "invoice" || !doc.enquiry_id || doc.gross_cents < 50 || doc.status !== "open") return null;
  const sql = db();
  const [existing] = await sql<{ token: string }[]>`
    select token from payments where document_id = ${doc.id} and status in ('open','pending','failed') limit 1`;
  if (existing) return `${siteUrl()}/zahlung/${existing.token}`;
  const token = randomBytes(18).toString("base64url");
  await sql`insert into payments (enquiry_id, document_id, token, description, amount_cents)
    values (${doc.enquiry_id}, ${doc.id}, ${token}, ${`Rechnung ${doc.number}`}, ${doc.gross_cents})`;
  return `${siteUrl()}/zahlung/${token}`;
}

/** Renders the PDF and e-mails it. The document must be finalized. */
export async function sendDocument(id: string, to: string, subject: string, text: string, actor: string) {
  const doc = await getDocument(id);
  if (!doc || doc.row.status === "draft") return { ok: false as const, error: "Bitte das Dokument zuerst abschließen." };
  const row = doc.row;
  const seller = await sellerSnapshot();
  const pdf = await renderDocumentPdf(row, seller);
  // a corrected invoice goes out together with the cancellation of the invoice it replaces
  const replaced = await replacedInvoiceStorno(row);
  const stornoAttachment = replaced
    ? [{ filename: pdfFilename(replaced), content: Buffer.from(await renderDocumentPdf(replaced, seller)), contentType: "application/pdf" }]
    : [];
  let body = text.includes("{link}") ? text.replaceAll("{link}", documentLink(row)) : `${text}\n\n${documentLink(row)}`;
  const payLink = await ensurePaymentLink(row);
  if (payLink) body += `\n\nBequem online bezahlen:\n${payLink}`;
  const s = await getSettings();
  const res = await deliverMail({
    to,
    subject,
    text: body,
    buttonLabel: (url) =>
      url.includes("/zahlung/") ? "Jetzt online bezahlen" : row.kind === "offer" ? "Angebot ansehen & annehmen" : "Rechnung online ansehen",
    replyTo: s.email ?? undefined,
    attachments: [{ filename: pdfFilename(row), content: Buffer.from(pdf), contentType: "application/pdf" }, ...stornoAttachment],
  });
  if (!res.ok) {
    await logDocEvent(id, actor, `E-Mail an ${to} fehlgeschlagen: ${res.error.slice(0, 160)}`);
    return { ok: false as const, error: res.error };
  }
  await db()`update documents set sent_at = now(), customer_email = coalesce(customer_email, ${to}), updated_at = now() where id = ${id}`;
  await logDocEvent(id, actor, `Per E-Mail an ${to} gesendet`);
  if (row.enquiry_id) {
    await db()`insert into enquiry_events (enquiry_id, actor, type, detail)
      values (${row.enquiry_id}, ${actor}, 'document', ${`${row.kind === "offer" ? "Angebot" : "Rechnung"} ${row.number} an ${to} gesendet`})`;
  }
  return { ok: true as const };
}
