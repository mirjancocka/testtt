"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { db } from "./db";
import { documentByToken, logDocEvent } from "./documents";
import { sendMail } from "./email";
import { siteUrl } from "./format";
import { clientIp, rateLimit } from "./rate-limit";
import { getSettings } from "./settings";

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
  const s = await getSettings();
  const to = s.notificationEmail ?? s.email;
  if (to) {
    await sendMail({
      to,
      subject: `Angebot ${doc.number} angenommen – ${doc.customer_name}`,
      text: `${name} hat das Angebot ${doc.number} (${doc.title || "ohne Betreff"}) online angenommen.\n\nIm Admin ansehen: ${siteUrl()}/admin/dokumente/${doc.id}`,
    });
  }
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
