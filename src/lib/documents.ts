import "server-only";
import { randomBytes } from "node:crypto";
import { getBilling } from "./billing";
import { db } from "./db";
import { computeTotals, type DocItem } from "./document-math";
import { siteUrl } from "./format";
import { getSettings } from "./settings";

export type DocKind = "offer" | "invoice";
export type DocStatus = "draft" | "open" | "accepted" | "declined" | "paid" | "cancelled";

export type Seller = {
  name: string;
  brand: string;
  owner: string | null;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  phone: string | null;
  email: string | null;
  website: string;
  vatId: string | null;
  taxNumber: string | null;
  register: string | null;
  iban: string | null;
  bic: string | null;
  bankName: string | null;
};

export type DocumentRow = {
  id: string;
  kind: DocKind;
  number: string | null;
  status: DocStatus;
  enquiry_id: string | null;
  enquiry_reference: string | null;
  enquiry_package_id: string | null;
  source_id: string | null;
  source_number: string | null;
  token: string;
  customer_name: string;
  customer_company: string | null;
  customer_street: string | null;
  customer_postal_code: string | null;
  customer_city: string | null;
  customer_email: string | null;
  title: string;
  intro: string;
  closing: string;
  issue_date: string;
  service_date: string | null;
  due_date: string | null;
  valid_until: string | null;
  prices_gross: boolean;
  small_business: boolean;
  items: DocItem[];
  net_cents: number;
  vat_cents: number;
  gross_cents: number;
  seller: Seller | null;
  sent_at: string | null;
  email_opened_at: string | null;
  email_last_opened_at: string | null;
  email_open_count: number;
  viewed_at: string | null;
  last_viewed_at: string | null;
  view_count: number;
  accepted_at: string | null;
  accepted_by: string | null;
  accepted_signature: string | null;
  accepted_signature_kind: "drawn" | "typed" | null;
  paid_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
};

export type DocumentInput = {
  kind: DocKind;
  enquiryId: string | null;
  sourceId?: string | null;
  customerName: string;
  customerCompany: string | null;
  customerStreet: string | null;
  customerPostalCode: string | null;
  customerCity: string | null;
  customerEmail: string | null;
  title: string;
  intro: string;
  closing: string;
  issueDate: string;
  serviceDate: string | null;
  dueDate: string | null;
  validUntil: string | null;
  pricesGross: boolean;
  items: DocItem[];
};

const COLS = (sql: ReturnType<typeof db>) => sql`
  d.*, to_char(d.issue_date, 'YYYY-MM-DD') as issue_date, to_char(d.due_date, 'YYYY-MM-DD') as due_date,
  to_char(d.valid_until, 'YYYY-MM-DD') as valid_until, e.reference as enquiry_reference, e.package_id as enquiry_package_id, s.number as source_number`;

const FROM = (sql: ReturnType<typeof db>) => sql`
  from documents d left join enquiries e on e.id = d.enquiry_id left join documents s on s.id = d.source_id`;

export const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export async function listDocuments(opts: { kind?: string; status?: string; q?: string }) {
  const sql = db();
  const q = opts.q?.trim() ? `%${opts.q.trim().replace(/[%_\\]/g, (m) => `\\${m}`)}%` : null;
  return sql<DocumentRow[]>`
    select ${COLS(sql)} ${FROM(sql)}
    where true
      ${opts.kind ? sql`and d.kind = ${opts.kind}` : sql``}
      ${opts.status ? sql`and d.status = ${opts.status}` : sql``}
      ${q ? sql`and (d.customer_name ilike ${q} or coalesce(d.customer_company,'') ilike ${q} or coalesce(d.number,'') ilike ${q} or d.title ilike ${q})` : sql``}
    order by d.created_at desc limit 200`;
}

export async function getDocument(id: string) {
  if (!isUuid(id)) return null;
  const sql = db();
  const [[row], events, children] = await Promise.all([
    sql<DocumentRow[]>`select ${COLS(sql)} ${FROM(sql)} where d.id = ${id}`,
    sql<{ id: number; detail: string; created_at: string; actor_name: string | null }[]>`
    select ev.id, ev.detail, ev.created_at, u.name as actor_name from document_events ev
    left join admin_users u on u.id = ev.actor where ev.document_id = ${id} order by ev.created_at desc`,
    sql<{ id: string; kind: DocKind; number: string | null; status: DocStatus; title: string }[]>`
    select id, kind, number, status, title from documents where source_id = ${id} order by created_at`,
  ]);
  if (!row) return null;
  return { row, events, children };
}

export async function documentByToken(token: string): Promise<DocumentRow | null> {
  if (!/^[A-Za-z0-9_-]{24,48}$/.test(token)) return null;
  const sql = db();
  const [row] = await sql<DocumentRow[]>`select ${COLS(sql)} ${FROM(sql)} where d.token = ${token} and d.status <> 'draft'`;
  return row ?? null;
}

export async function documentsForEnquiry(enquiryId: string) {
  const sql = db();
  return sql<DocumentRow[]>`select ${COLS(sql)} ${FROM(sql)} where d.enquiry_id = ${enquiryId} order by d.created_at desc`;
}

export async function logDocEvent(documentId: string, actor: string | null, detail: string) {
  await db()`insert into document_events (document_id, actor, type, detail) values (${documentId}, ${actor}, 'event', ${detail})`;
}

export function documentLink(row: Pick<DocumentRow, "token">) {
  return `${siteUrl()}/dokument/${row.token}`;
}

export async function createDocument(input: DocumentInput, userId: string): Promise<string> {
  const billing = await getBilling();
  const t = computeTotals(input.items, input.pricesGross, billing.smallBusiness);
  const token = randomBytes(24).toString("base64url");
  const [row] = await db()<{ id: string }[]>`
    insert into documents (kind, enquiry_id, source_id, token, customer_name, customer_company, customer_street, customer_postal_code,
      customer_city, customer_email, title, intro, closing, issue_date, service_date, due_date, valid_until, prices_gross,
      small_business, items, net_cents, vat_cents, gross_cents, created_by)
    values (${input.kind}, ${input.enquiryId}, ${input.sourceId ?? null}, ${token}, ${input.customerName}, ${input.customerCompany},
      ${input.customerStreet}, ${input.customerPostalCode}, ${input.customerCity}, ${input.customerEmail}, ${input.title}, ${input.intro},
      ${input.closing}, ${input.issueDate}, ${input.serviceDate}, ${input.dueDate}, ${input.validUntil}, ${input.pricesGross},
      ${billing.smallBusiness}, ${db().json(input.items as never)}, ${t.netCents}, ${t.vatCents}, ${t.grossCents}, ${userId})
    returning id`;
  await logDocEvent(row.id, userId, "Entwurf erstellt");
  return row.id;
}

export async function updateDraft(id: string, input: DocumentInput, userId: string): Promise<boolean> {
  const billing = await getBilling();
  const t = computeTotals(input.items, input.pricesGross, billing.smallBusiness);
  const rows = await db()`
    update documents set customer_name = ${input.customerName}, customer_company = ${input.customerCompany},
      customer_street = ${input.customerStreet}, customer_postal_code = ${input.customerPostalCode}, customer_city = ${input.customerCity},
      customer_email = ${input.customerEmail}, title = ${input.title}, intro = ${input.intro}, closing = ${input.closing},
      issue_date = ${input.issueDate}, service_date = ${input.serviceDate}, due_date = ${input.dueDate}, valid_until = ${input.validUntil},
      prices_gross = ${input.pricesGross}, small_business = ${billing.smallBusiness}, items = ${db().json(input.items as never)},
      net_cents = ${t.netCents}, vat_cents = ${t.vatCents}, gross_cents = ${t.grossCents}, updated_at = now()
    where id = ${id} and status = 'draft' returning id`;
  if (rows.length) await logDocEvent(id, userId, "Entwurf gespeichert");
  return rows.length > 0;
}

export async function sellerSnapshot(): Promise<Seller> {
  const [s, b] = await Promise.all([getSettings(), getBilling()]);
  return {
    name: s.legalName ?? s.businessName,
    brand: s.businessName,
    owner: s.owner,
    street: s.street,
    postalCode: s.postalCode,
    city: s.city,
    phone: s.phone,
    email: s.email,
    website: siteUrl().replace(/^https?:\/\//, ""),
    vatId: s.vatId,
    taxNumber: b.taxNumber || null,
    register: s.register,
    iban: b.iban || null,
    bic: b.bic || null,
    bankName: b.bankName || null,
  };
}

const todayBerlin = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** What is still missing before this document may be finalized. */
export function missingForFinalize(row: DocumentRow, seller: Seller): string[] {
  const missing: string[] = [];
  if (!row.items.length) missing.push("mindestens eine Position");
  if (!row.customer_name) missing.push("Name der Kundin / des Kunden");
  if (!seller.street || !seller.postalCode || !seller.city) missing.push("Ihre Anschrift (Einstellungen → Unternehmen)");
  if (row.kind === "invoice") {
    if (!row.customer_street || !row.customer_postal_code || !row.customer_city) missing.push("vollständige Rechnungsanschrift");
    if (!row.service_date) missing.push("Leistungsdatum");
    if (!seller.taxNumber && !seller.vatId) missing.push("Steuernummer oder USt-IdNr. (Einstellungen → Rechnungsdaten)");
  }
  return missing;
}

/**
 * Assigns the next number (AN-2026-0001 / RE-2026-0001), freezes seller data
 * and sets default validity / due dates. Numbers are consecutive per kind and year.
 */
export async function finalizeDocument(id: string, userId: string): Promise<{ ok: true; number: string } | { ok: false; error: string }> {
  const doc = await getDocument(id);
  if (!doc) return { ok: false, error: "Dokument nicht gefunden." };
  if (doc.row.status !== "draft") return { ok: true, number: doc.row.number ?? "" };
  const seller = await sellerSnapshot();
  const missing = missingForFinalize(doc.row, seller);
  if (missing.length) return { ok: false, error: `Bitte ergänzen: ${missing.join(", ")}.` };
  const billing = await getBilling();
  const today = todayBerlin();
  const issue = doc.row.issue_date < today ? today : doc.row.issue_date;
  const year = Number(issue.slice(0, 4));
  const prefix = doc.row.kind === "offer" ? "AN" : "RE";
  const t = computeTotals(doc.row.items, doc.row.prices_gross, billing.smallBusiness);
  const number = await db().begin(async (tx) => {
    const [c] = await tx<{ last: number }[]>`
      insert into document_counters (kind, year, last) values (${doc.row.kind}, ${year}, 1)
      on conflict (kind, year) do update set last = document_counters.last + 1 returning last`;
    const num = `${prefix}-${year}-${String(c.last).padStart(4, "0")}`;
    const rows = await tx`
      update documents set number = ${num}, status = 'open', issue_date = ${issue}, seller = ${tx.json(seller as never)},
        small_business = ${billing.smallBusiness}, net_cents = ${t.netCents}, vat_cents = ${t.vatCents}, gross_cents = ${t.grossCents},
        valid_until = ${doc.row.kind === "offer" ? doc.row.valid_until ?? addDays(issue, billing.offerValidDays) : null},
        due_date = ${doc.row.kind === "invoice" ? doc.row.due_date ?? addDays(issue, billing.paymentTermDays) : null},
        updated_at = now()
      where id = ${id} and status = 'draft' returning id`;
    if (!rows.length) throw new Error("already finalized");
    await tx`insert into document_events (document_id, actor, type, detail) values (${id}, ${userId}, 'event', ${`Abgeschlossen als ${num}`})`;
    return num;
  });
  if (doc.row.enquiry_id) {
    await db()`insert into enquiry_events (enquiry_id, actor, type, detail)
      values (${doc.row.enquiry_id}, ${userId}, 'document', ${`${doc.row.kind === "offer" ? "Angebot" : "Rechnung"} ${number} erstellt`})`;
    if (doc.row.kind === "offer") {
      await db()`update enquiries set status = 'quoted', quoted_amount_cents = ${t.grossCents}, updated_at = now()
        where id = ${doc.row.enquiry_id} and status in ('new','contacted')`;
    }
  }
  return { ok: true, number };
}

/** Copies a document into a new draft – same kind (new version) or offer → invoice. */
export async function copyToDraft(id: string, kind: DocKind, userId: string): Promise<string | null> {
  const doc = await getDocument(id);
  if (!doc) return null;
  const r = doc.row;
  const billing = await getBilling();
  const newId = await createDocument(
    {
      kind,
      enquiryId: r.enquiry_id,
      sourceId: r.id,
      customerName: r.customer_name,
      customerCompany: r.customer_company,
      customerStreet: r.customer_street,
      customerPostalCode: r.customer_postal_code,
      customerCity: r.customer_city,
      customerEmail: r.customer_email,
      title: r.title,
      intro: kind === r.kind ? r.intro : kind === "invoice" ? billing.invoiceIntro : billing.offerIntro,
      closing: kind === r.kind ? r.closing : kind === "invoice" ? billing.invoiceClosing : billing.offerClosing,
      issueDate: todayBerlin(),
      serviceDate: r.service_date,
      dueDate: null,
      validUntil: null,
      pricesGross: r.prices_gross,
      items: r.items,
    },
    userId,
  );
  await logDocEvent(newId, userId, `Erstellt aus ${r.number ?? "Entwurf"}`);
  return newId;
}

/**
 * Cancels a finalized invoice the GoBD way: a cancellation invoice with the
 * negated positions gets its own number; the original is marked cancelled.
 */
export async function cancelInvoice(id: string, userId: string): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const doc = await getDocument(id);
  if (!doc || doc.row.kind !== "invoice") return { ok: false, error: "Rechnung nicht gefunden." };
  const r = doc.row;
  if (r.status === "draft") return { ok: false, error: "Entwürfe können einfach gelöscht werden." };
  if (r.status === "cancelled") return { ok: false, error: "Diese Rechnung ist bereits storniert." };
  const stornoId = await createDocument(
    {
      kind: "invoice",
      enquiryId: r.enquiry_id,
      sourceId: r.id,
      customerName: r.customer_name,
      customerCompany: r.customer_company,
      customerStreet: r.customer_street,
      customerPostalCode: r.customer_postal_code,
      customerCity: r.customer_city,
      customerEmail: r.customer_email,
      title: `Stornorechnung zu ${r.number}`,
      intro: `hiermit stornieren wir die Rechnung ${r.number} vom ${new Date(`${r.issue_date}T12:00:00`).toLocaleDateString("de-DE")} vollständig.`,
      closing: "",
      issueDate: todayBerlin(),
      serviceDate: r.service_date,
      dueDate: todayBerlin(),
      validUntil: null,
      pricesGross: r.prices_gross,
      items: r.items.map((it) => ({ ...it, quantity: -it.quantity })),
    },
    userId,
  );
  const fin = await finalizeDocument(stornoId, userId);
  if (!fin.ok) {
    await db()`delete from documents where id = ${stornoId}`;
    return fin;
  }
  await db()`update documents set status = 'cancelled', cancelled_at = now(), updated_at = now() where id = ${id}`;
  await logDocEvent(id, userId, `Storniert durch ${fin.number}`);
  return { ok: true, id: stornoId };
}

/**
 * "Korrigieren": a sent document must not be changed in place (GoBD for invoices; for offers the
 * customer may already have the old version). Instead:
 *  - invoice → cancellation invoice for the original + new editable draft that replaces it
 *  - offer   → old version is withdrawn (status cancelled) + new editable draft
 */
export async function correctDocument(id: string, userId: string): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const doc = await getDocument(id);
  if (!doc) return { ok: false, error: "Dokument nicht gefunden." };
  const r = doc.row;
  if (r.status === "draft") return { ok: false, error: "Entwürfe können direkt bearbeitet werden." };
  if (r.status === "cancelled") return { ok: false, error: "Dieses Dokument ist bereits storniert." };
  if (r.title.startsWith("Stornorechnung")) return { ok: false, error: "Eine Stornorechnung kann nicht korrigiert werden." };

  if (r.kind === "invoice") {
    const storno = await cancelInvoice(id, userId);
    if (!storno.ok) return storno;
    const [st] = await db()<{ number: string }[]>`select number from documents where id = ${storno.id}`;
    const newId = await copyToDraft(id, "invoice", userId);
    if (!newId) return { ok: false, error: "Neue Rechnung konnte nicht erstellt werden." };
    const note = `Diese Rechnung ersetzt die Rechnung ${r.number} (storniert mit ${st.number}).`;
    await db()`update documents set intro = ${`${note}\n\n${r.intro ?? ""}`.trim()}, updated_at = now() where id = ${newId}`;
    await logDocEvent(newId, userId, `Korrektur zu ${r.number} – ersetzt die stornierte Rechnung`);
    return { ok: true, id: newId };
  }

  const newId = await copyToDraft(id, "offer", userId);
  if (!newId) return { ok: false, error: "Neue Version konnte nicht erstellt werden." };
  await db()`update documents set status = 'cancelled', cancelled_at = now(), updated_at = now() where id = ${id}`;
  await logDocEvent(id, userId, "Ersetzt durch neue Version (zur Änderung zurückgezogen)");
  await logDocEvent(newId, userId, `Neue Version von Angebot ${r.number}`);
  return { ok: true, id: newId };
}

/** For a corrected invoice: the cancellation invoice of the invoice it replaces (sent along with it). */
export async function replacedInvoiceStorno(doc: Pick<DocumentRow, "kind" | "source_id" | "title">) {
  if (doc.kind !== "invoice" || !doc.source_id || doc.title.startsWith("Stornorechnung")) return null;
  const [st] = await db()<{ id: string }[]>`
    select s.id from documents s join documents o on o.id = s.source_id
     where o.id = ${doc.source_id} and o.kind = 'invoice' and o.status = 'cancelled'
       and s.title like 'Stornorechnung%' and s.status <> 'draft'
     order by s.created_at desc limit 1`;
  return st ? (await getDocument(st.id))?.row ?? null : null;
}

/**
 * Records that the customer opened the e-mail (tracking image) or viewed the document online.
 * Only counts for sent documents; the first time is also written to the document's history.
 */
export async function trackDocument(token: string, what: "open" | "view") {
  const sql = db();
  const rows =
    what === "open"
      ? await sql<{ id: string; first: boolean }[]>`
          update documents set email_open_count = email_open_count + 1, email_last_opened_at = now(),
            email_opened_at = coalesce(email_opened_at, now())
          where token = ${token} and sent_at is not null and status <> 'draft'
          returning id, email_open_count = 1 as first`
      : await sql<{ id: string; first: boolean }[]>`
          update documents set view_count = view_count + 1, last_viewed_at = now(), viewed_at = coalesce(viewed_at, now())
          where token = ${token} and status <> 'draft'
          returning id, view_count = 1 as first`;
  const r = rows[0];
  if (r?.first) await logDocEvent(r.id, null, what === "open" ? "E-Mail vom Kunden geöffnet" : "Vom Kunden online angesehen");
}
