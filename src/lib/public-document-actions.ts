"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { db } from "./db";
import { documentByToken, getDocument, logDocEvent, sellerSnapshot } from "./documents";
import { renderDocumentPdf, pdfFilename } from "./document-pdf";
import { sendMail } from "./email";
import { dateDe, dateTimeDe, euro, siteUrl } from "./format";
import { clientIp, rateLimit } from "./rate-limit";
import { getSettingsFresh } from "./settings";

export type AcceptState = { ok?: boolean; error?: string } | undefined;

/** Customer accepts an offer from the public document page. */
export async function acceptOfferAction(_: AcceptState, fd: FormData): Promise<AcceptState> {
  const token = String(fd.get("token") ?? "");
  const name = String(fd.get("name") ?? "").trim().slice(0, 120);
  if (name.length < 2) return { error: "Bitte geben Sie Ihren Namen ein." };
  const signature = String(fd.get("signature") ?? "");
  const signatureKind = fd.get("signatureKind") === "typed" ? "typed" : "drawn";
  if (!signature) return { error: signatureKind === "typed" ? "Bitte geben Sie Ihren Namen ein." : "Bitte unterschreiben Sie im Feld oben." };
  const sigCheck = checkSignature(signature);
  if (sigCheck) return { error: sigCheck };
  if (fd.get("confirm") !== "on") return { error: "Bitte bestätigen Sie die Annahme." };
  const limit = await rateLimit("accept-offer", clientIp(await headers()), 10, 3600);
  if (!limit.ok) return { error: "Zu viele Versuche. Bitte später erneut versuchen." };
  const doc = await documentByToken(token);
  if (!doc || doc.kind !== "offer") return { error: "Angebot nicht gefunden." };
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  if (doc.status !== "open") return { error: "Dieses Angebot kann nicht mehr angenommen werden." };
  if (doc.valid_until && doc.valid_until < today) return { error: "Dieses Angebot ist abgelaufen. Bitte kontaktieren Sie uns." };
  const rows = await db()`update documents set status = 'accepted', accepted_at = now(), accepted_by = ${name},
      accepted_signature = ${signature}, accepted_signature_kind = ${signatureKind}, updated_at = now()
    where id = ${doc.id} and status = 'open' returning id`;
  if (!rows.length) return { error: "Dieses Angebot kann nicht mehr angenommen werden." };
  await logDocEvent(doc.id, null, `Online angenommen und ${signatureKind === "typed" ? "mit Namen" : "handschriftlich"} unterschrieben von ${name}`);
  if (doc.enquiry_id) {
    await db()`insert into enquiry_events (enquiry_id, type, detail) values (${doc.enquiry_id}, 'document', ${`Angebot ${doc.number} online angenommen von ${name}`})`;
    await db()`update enquiries set status = 'booked', updated_at = now() where id = ${doc.enquiry_id} and status in ('new','contacted','quoted')`;
  }
  await notifyOfferAccepted(doc.id, name, signatureKind);
  revalidatePath(`/dokument/${token}`);
  return { ok: true };
}

const PNG_PREFIX = "data:image/png;base64,";

/** Accepts only a reasonably sized PNG with visible content (not a single dot). */
function checkSignature(dataUrl: string): string | null {
  const invalid = "Die Unterschrift konnte nicht gelesen werden. Bitte erneut unterschreiben.";
  if (!dataUrl.startsWith(PNG_PREFIX) || dataUrl.length > 400_000) return invalid;
  const bytes = Buffer.from(dataUrl.slice(PNG_PREFIX.length), "base64");
  const isPng = bytes.length > 24 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (!isPng) return invalid;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > 2000 || height > 1000) return invalid;
  if (width < 60 && height < 60) return "Die Unterschrift ist zu klein. Bitte unterschreiben Sie im Feld.";
  return null;
}

/** Tells the team (Einstellungen → Benachrichtigungs-E-Mail) that an offer was signed, with the signed PDF attached. */
async function notifyOfferAccepted(id: string, signer: string, kind: "drawn" | "typed") {
  try {
    const s = await getSettingsFresh();
    const to = s.notificationEmail ?? s.email;
    if (!to) return;
    const doc = (await getDocument(id))?.row;
    if (!doc) return;
    let eventLine: string | null = null;
    if (doc.enquiry_id) {
      const [e] = await db()<{ event_date: string | null; event_time: string | null; guests: number | null; reference: string }[]>`
        select to_char(event_date, 'YYYY-MM-DD') as event_date, event_time, guests, reference from enquiries where id = ${doc.enquiry_id}`;
      if (e?.event_date) eventLine = `${dateDe(e.event_date)}${e.event_time ? `, ${e.event_time} Uhr` : ""}${e.guests ? ` · ${e.guests} Gäste` : ""} (${e.reference})`;
    }
    const pdf = await renderDocumentPdf(doc, await sellerSnapshot());
    const lines = [
      "Guten Tag,",
      "",
      `${signer} hat soeben das Angebot ${doc.number} online angenommen und unterschrieben.`,
      "",
      `• Angebot: ${doc.number}${doc.title ? ` – ${doc.title}` : ""}`,
      `• Kunde: ${doc.customer_name}${doc.customer_email ? ` (${doc.customer_email})` : ""}`,
      `• Betrag: ${euro(doc.gross_cents)} brutto`,
      ...(eventLine ? [`• Termin: ${eventLine}`] : []),
      `• Unterschrift: ${kind === "typed" ? "mit Namen" : "handschriftlich"}, ${dateTimeDe(new Date())} Uhr`,
      "",
      "Die unterschriebene Fassung liegt als PDF bei. Die Anfrage steht jetzt auf „Gebucht“ und erscheint im Buchungskalender.",
      "",
      `${siteUrl()}/admin/dokumente/${doc.id}`,
    ];
    await sendMail({
      to,
      subject: `✔ Angebot ${doc.number} unterschrieben – ${doc.customer_name}`,
      text: lines.join("\n"),
      buttonLabel: () => "Im Admin öffnen",
      attachments: [{ filename: pdfFilename(doc), content: Buffer.from(pdf), contentType: "application/pdf" }],
    });
  } catch (err) {
    console.error("offer accepted notification failed", err);
  }
}
