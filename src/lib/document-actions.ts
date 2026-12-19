"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import "./zod";
import * as z from "zod";
import type { FormState } from "./admin-actions";
import { requireUser } from "./auth";
import { billingSchema } from "./billing-schema";
import { saveBilling } from "./billing";
import { db } from "./db";
import { sendDocument } from "./document-mail";
import { brochureAttachments, offerBrochureAttachment, uploadedPdfs } from "./mail-attachments";
import { cancelInvoice, copyToDraft, createDocument, finalizeDocument, getDocument, isUuid, logDocEvent, updateDraft, type DocumentInput } from "./documents";
import { deliverMail, verifySmtp } from "./email";
import { getMailSettings, mailSettingsSchema, saveMailSettings } from "./mail-settings";
import { defaultMailTemplates, mailTemplatesSchema, saveMailTemplates } from "./mail-templates";
import { buildConfirmation, SAMPLE_CONFIRMATION } from "./enquiry-mail";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const opt = (v: string) => (v.trim() === "" ? null : v.trim());
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Datum fehlt");
const optDate = z.union([z.literal(""), isoDate]).transform((v) => (v === "" ? null : v));

function zodErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[i.path.join(".")] ??= i.message;
  return out;
}

const itemSchema = z.object({
  description: z.string().trim().min(1, "Beschreibung fehlt").max(2000),
  quantity: z.number().finite().refine((v) => v !== 0 && Math.abs(v) <= 100_000, "Menge prüfen"),
  unit: z.string().trim().max(20),
  unitPriceCents: z.number().int().refine((v) => Math.abs(v) <= 10_000_000, "Preis prüfen"),
  vatRate: z.union([z.literal(7), z.literal(19), z.literal(0)]),
});

const docSchema = z.object({
  kind: z.enum(["offer", "invoice"]),
  enquiryId: z.string().transform((v) => (isUuid(v) ? v : null)),
  customerName: z.string().trim().min(2, "Name fehlt").max(120),
  customerCompany: z.string().trim().max(120).transform(opt),
  customerStreet: z.string().trim().max(120).transform(opt),
  customerPostalCode: z.string().trim().max(10).transform(opt),
  customerCity: z.string().trim().max(80).transform(opt),
  customerEmail: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Ungültige E-Mail")
    .transform(opt),
  title: z.string().trim().max(200),
  intro: z.string().trim().max(3000),
  closing: z.string().trim().max(3000),
  issueDate: isoDate,
  serviceDate: z.string().trim().max(80).transform(opt),
  dueDate: optDate,
  validUntil: optDate,
  pricesGross: z.boolean(),
  items: z.array(itemSchema).max(100),
});

function parseDoc(fd: FormData) {
  let items: unknown = [];
  try {
    items = JSON.parse(str(fd, "items") || "[]");
  } catch {
    items = null;
  }
  return docSchema.safeParse({
    kind: str(fd, "kind"),
    enquiryId: str(fd, "enquiryId"),
    customerName: str(fd, "customerName"),
    customerCompany: str(fd, "customerCompany"),
    customerStreet: str(fd, "customerStreet"),
    customerPostalCode: str(fd, "customerPostalCode"),
    customerCity: str(fd, "customerCity"),
    customerEmail: str(fd, "customerEmail"),
    title: str(fd, "title"),
    intro: str(fd, "intro"),
    closing: str(fd, "closing"),
    issueDate: str(fd, "issueDate"),
    serviceDate: str(fd, "serviceDate"),
    dueDate: str(fd, "dueDate"),
    validUntil: str(fd, "validUntil"),
    pricesGross: str(fd, "pricesGross") !== "net",
    items,
  });
}

export async function saveDocumentAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseDoc(fd);
  if (!parsed.success) {
    const errors = zodErrors(parsed.error);
    const itemErr = Object.entries(errors).find(([k]) => k.startsWith("items"));
    if (itemErr) errors.items = `Position ${Number(itemErr[0].split(".")[1] ?? 0) + 1}: ${itemErr[1]}`;
    return { errors, message: "Bitte Eingaben prüfen." };
  }
  const input: DocumentInput = parsed.data;
  const id = str(fd, "id");
  const intent = str(fd, "intent");
  let docId = id;
  if (id) {
    if (!isUuid(id) || !(await updateDraft(id, input, user.id))) return { message: "Nur Entwürfe können bearbeitet werden." };
  } else {
    docId = await createDocument(input, user.id);
  }
  revalidatePath("/admin/dokumente");
  if (intent === "finalize") {
    const fin = await finalizeDocument(docId, user.id);
    if (!fin.ok) {
      if (!id) redirect(`/admin/dokumente/${docId}?hinweis=${encodeURIComponent(fin.error)}`);
      return { message: fin.error };
    }
    redirect(`/admin/dokumente/${docId}?abgeschlossen=1`);
  }
  if (!id) redirect(`/admin/dokumente/${docId}?gespeichert=1`);
  revalidatePath(`/admin/dokumente/${docId}`);
  return { ok: true, message: "Entwurf gespeichert." };
}

export async function sendDocumentAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = z
    .object({
      id: z.string().refine(isUuid),
      to: z.string().trim().email("Ungültige E-Mail"),
      subject: z.string().trim().min(3, "Betreff fehlt").max(200),
      text: z.string().trim().min(10, "Nachricht fehlt").max(10_000),
    })
    .safeParse({ id: str(fd, "id"), to: str(fd, "to"), subject: str(fd, "subject"), text: str(fd, "text") });
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  const { id, to, subject, text } = parsed.data;
  const uploads = await uploadedPdfs(fd.getAll("extraPdf"));
  if (!uploads.ok) return { errors: { extraPdf: uploads.error }, message: "Bitte Eingaben prüfen." };
  // menu brochures go with offers only, never with invoices
  const isInvoice = (await getDocument(id))?.row.kind === "invoice";
  const brochures = await brochureAttachments(isInvoice ? [] : fd.getAll("brochure").map(String));
  if (!brochures.ok) return { message: `Nicht gesendet: ${brochures.error}` };
  const own = fd.get("offerBrochure") === "1" ? await offerBrochureAttachment(id) : { ok: true as const, files: [] };
  if (!own.ok) return { message: `Nicht gesendet: ${own.error}` };
  const res = await sendDocument(id, to, subject, text, user.id, [...own.files, ...brochures.files, ...uploads.files]);
  revalidatePath(`/admin/dokumente/${id}`);
  if (!res.ok) return { message: `Nicht gesendet: ${res.error}` };
  return { ok: true, message: `Gesendet an ${to}.` };
}

const STATUS_CHANGES: Record<string, { from: string[]; label: string }> = {
  accepted: { from: ["open", "declined"], label: "Als angenommen markiert" },
  declined: { from: ["open", "accepted"], label: "Als abgelehnt markiert" },
  paid: { from: ["open"], label: "Als bezahlt markiert" },
  open: { from: ["accepted", "declined", "paid"], label: "Wieder auf offen gesetzt" },
};

export async function setDocumentStatusAction(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id");
  const status = str(fd, "status");
  const change = STATUS_CHANGES[status];
  if (!isUuid(id) || !change) return;
  const doc = await getDocument(id);
  if (!doc || !change.from.includes(doc.row.status)) return;
  if (doc.row.kind === "offer" && status === "paid") return;
  if (doc.row.kind === "invoice" && (status === "accepted" || status === "declined")) return;
  await db()`update documents set status = ${status},
    paid_at = case when ${status} = 'paid' then now() when ${status} = 'open' then null else paid_at end,
    accepted_at = case when ${status} = 'accepted' then now() when ${status} = 'open' then null else accepted_at end,
    updated_at = now() where id = ${id}`;
  await logDocEvent(id, user.id, change.label);
  if (doc.row.enquiry_id && status === "accepted") {
    await db()`update enquiries set status = 'booked', updated_at = now() where id = ${doc.row.enquiry_id} and status in ('new','contacted','quoted')`;
  }
  revalidatePath(`/admin/dokumente/${id}`);
  revalidatePath("/admin/dokumente");
}

export async function copyDocumentAction(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id");
  const kind = str(fd, "kind") === "invoice" ? "invoice" : "offer";
  if (!isUuid(id)) return;
  const newId = await copyToDraft(id, kind, user.id);
  if (newId) redirect(`/admin/dokumente/${newId}?kopie=1`);
}

export async function cancelInvoiceAction(fd: FormData) {
  const user = await requireUser("owner");
  const id = str(fd, "id");
  if (!isUuid(id)) return;
  const res = await cancelInvoice(id, user.id);
  revalidatePath("/admin/dokumente");
  if (res.ok) redirect(`/admin/dokumente/${res.id}?storno=1`);
  redirect(`/admin/dokumente/${id}?hinweis=${encodeURIComponent(res.error)}`);
}

export async function correctDocumentAction(fd: FormData) {
  const user = await requireUser("owner");
  const id = str(fd, "id");
  if (!isUuid(id)) return;
  const { correctDocument } = await import("./documents");
  const res = await correctDocument(id, user.id);
  revalidatePath("/admin/dokumente");
  if (res.ok) redirect(`/admin/dokumente/${res.id}?korrektur=1`);
  redirect(`/admin/dokumente/${id}?hinweis=${encodeURIComponent(res.error)}`);
}

export async function deleteDraftAction(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  if (!isUuid(id)) return;
  await db()`delete from documents where id = ${id} and status = 'draft'`;
  revalidatePath("/admin/dokumente");
  redirect("/admin/dokumente?geloescht=1");
}

/* ---------- settings ---------- */

export async function saveBillingAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  const parsed = billingSchema.safeParse({
    taxNumber: str(fd, "taxNumber"),
    iban: str(fd, "iban").replace(/\s+/g, " ").toUpperCase(),
    bic: str(fd, "bic").toUpperCase(),
    bankName: str(fd, "bankName"),
    paymentTermDays: str(fd, "paymentTermDays"),
    offerValidDays: str(fd, "offerValidDays"),
    smallBusiness: fd.get("smallBusiness") === "on",
    defaultVat: str(fd, "defaultVat"),
    offerIntro: str(fd, "offerIntro"),
    offerClosing: str(fd, "offerClosing"),
    invoiceIntro: str(fd, "invoiceIntro"),
    invoiceClosing: str(fd, "invoiceClosing"),
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  await saveBilling(parsed.data);
  revalidatePath("/admin/einstellungen");
  return { ok: true, message: "Rechnungsdaten gespeichert." };
}

export async function saveMailSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  const parsed = mailSettingsSchema.safeParse({
    enabled: fd.get("enabled") === "on",
    host: str(fd, "host"),
    port: str(fd, "port") || "587",
    security: str(fd, "security"),
    user: str(fd, "user"),
    fromEmail: str(fd, "fromEmail"),
    fromName: str(fd, "fromName"),
    replyTo: str(fd, "replyTo"),
    bccSelf: fd.get("bccSelf") === "on",
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  if (parsed.data.enabled && (!parsed.data.host || !parsed.data.fromEmail)) {
    return { errors: { host: parsed.data.host ? "" : "Server fehlt", fromEmail: parsed.data.fromEmail ? "" : "Absender fehlt" }, message: "Zum Einschalten werden Server und Absender benötigt." };
  }
  const isGmail = /(^|\.)gmail\.com$|googlemail\.com$/i.test(parsed.data.host);
  // Google shows app passwords in groups of four ("abcd efgh ijkl mnop")
  const pw = isGmail ? str(fd, "password").replace(/\s+/g, "") : str(fd, "password");
  const password = fd.get("clearPassword") === "on" ? "" : pw === "" ? undefined : pw;
  await saveMailSettings(parsed.data, password);
  revalidatePath("/admin/einstellungen");
  if (!parsed.data.enabled) return { ok: true, message: "Gespeichert. SMTP ist ausgeschaltet." };
  const check = await verifySmtp();
  return check.ok
    ? { ok: true, message: "Gespeichert. Verbindung zum SMTP-Server erfolgreich geprüft." }
    : { message: `Gespeichert, aber die Verbindung schlug fehl: ${check.error}${isGmail && /535|534|Username and Password|Application-specific/i.test(check.error) ? " – Gmail verlangt ein App-Passwort (Bestätigung in zwei Schritten muss aktiv sein), nicht Ihr normales Google-Passwort." : ""}` };
}

export async function testMailAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("owner");
  const to = str(fd, "testTo").trim() || user.email;
  if (!z.string().email().safeParse(to).success) return { errors: { testTo: "Ungültige E-Mail" } };
  const s = await getMailSettings();
  const res = await deliverMail({
    to,
    bcc: null,
    subject: "Test-E-Mail von Ihrer Al-Sole-Verwaltung",
    text: `Hallo ${user.name},\n\ndiese Test-E-Mail bestätigt, dass der E-Mail-Versand funktioniert${s.enabled ? ` (SMTP: ${s.host})` : ""}.\n\nViele Grüße\nIhre Website`,
  });
  return res.ok ? { ok: true, message: `Test-E-Mail an ${to} gesendet (${res.via === "smtp" ? "SMTP" : "Resend"}).` } : { message: `Fehlgeschlagen: ${res.error}` };
}

export async function saveMailTemplatesAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  if (fd.get("reset") === "1") {
    await saveMailTemplates(defaultMailTemplates);
    revalidatePath("/admin/einstellungen");
    return { ok: true, message: "Standardtexte wiederhergestellt." };
  }
  const parsed = mailTemplatesSchema.safeParse({
    confirmSubject: str(fd, "confirmSubject"),
    confirmHeading: str(fd, "confirmHeading"),
    confirmGreeting: str(fd, "confirmGreeting"),
    confirmIntro: str(fd, "confirmIntro"),
    confirmShowDetails: fd.get("confirmShowDetails") === "on",
    confirmOutro: str(fd, "confirmOutro"),
    confirmButtonLabel: str(fd, "confirmButtonLabel"),
    confirmButtonUrl: str(fd, "confirmButtonUrl"),
    signatureGreeting: str(fd, "signatureGreeting"),
    signatureName: str(fd, "signatureName"),
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Bitte Eingaben prüfen." };
  await saveMailTemplates(parsed.data);
  revalidatePath("/admin/einstellungen");
  return { ok: true, message: "E-Mail-Texte gespeichert. Die Vorschau unten zeigt den neuen Stand." };
}

export async function sendConfirmationPreviewAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("owner");
  const to = str(fd, "previewTo").trim() || user.email;
  if (!z.string().email().safeParse(to).success) return { errors: { previewTo: "Ungültige E-Mail" } };
  const mail = await buildConfirmation(SAMPLE_CONFIRMATION);
  const res = await deliverMail({ to, bcc: null, ...mail, subject: `[Vorschau] ${mail.subject}` });
  return res.ok ? { ok: true, message: `Vorschau an ${to} gesendet.` } : { message: `Fehlgeschlagen: ${res.error}` };
}

export async function calendarFeedAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  const { disableCalendarFeed, rotateCalendarToken } = await import("./calendar-feed");
  const op = fd.get("op");
  if (op === "off") {
    await disableCalendarFeed();
    revalidatePath("/admin/einstellungen");
    return { ok: true, message: "Kalender-Link deaktiviert. Abonnierte Kalender erhalten keine Buchungen mehr." };
  }
  await rotateCalendarToken();
  revalidatePath("/admin/einstellungen");
  return {
    ok: true,
    message: op === "rotate"
      ? "Neuer Link erstellt. Der alte Link funktioniert nicht mehr – bitte im Kalender neu abonnieren."
      : "Kalender-Link erstellt. Kopieren Sie ihn und abonnieren Sie ihn in Outlook oder Google Kalender.",
  };
}

export async function saveRemindersAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("owner");
  const { reminderSettingsSchema, saveReminderSettings, runBookingReminders } = await import("./reminders");
  if (fd.get("op") === "run") {
    const r = await runBookingReminders({ force: true });
    return r.sent
      ? { ok: true, message: `Erinnerung für ${r.events} Buchung(en) an ${r.to} gesendet.` }
      : { ok: !r.reason?.includes("nicht gesendet"), message: `Nichts gesendet: ${r.reason}` };
  }
  const parsed = reminderSettingsSchema.safeParse({
    emailEnabled: fd.get("emailEnabled") === "on",
    emailDays: fd.getAll("emailDays").map(Number).filter((n) => Number.isInteger(n)),
    calendarAlert: str(fd, "calendarAlert"),
  });
  if (!parsed.success) return { message: "Bitte Eingaben prüfen." };
  await saveReminderSettings(parsed.data);
  revalidatePath("/admin/einstellungen");
  return { ok: true, message: "Erinnerungen gespeichert." };
}
