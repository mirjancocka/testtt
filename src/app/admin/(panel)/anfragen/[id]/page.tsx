import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, AInput, ATextarea, ConfirmButton, CopyButton, FieldError, SubmitButton } from "@/components/admin/action-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { cancelPaymentAction, createPaymentAction, deleteEnquiryAction, updateEnquiryAction } from "@/lib/admin-actions";
import { getEnquiry } from "@/lib/admin-queries";
import { requireUser } from "@/lib/auth";
import { BUDGETS, FORMATS, OCCASIONS, SERVICE_LEVELS, STATUS_LABELS, labelFor, detailLines } from "@/lib/enquiry-schema";
import { dateDe, dateTimeDe, euro, siteUrl, telHref } from "@/lib/format";
import { PAYMENT_STATUS_LABELS, paymentsEnabled, paymentsForEnquiry } from "@/lib/payments";
import { DocStatus } from "@/components/admin/doc-status";
import { euroDe } from "@/lib/document-math";
import { documentsForEnquiry } from "@/lib/documents";

export const metadata = { title: "Anfrage" };

export default async function EnquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  // load the enquiry first: if it was just deleted we stop here instead of leaving
  // payment/document queries in flight while the page is torn down
  const data = await getEnquiry(id);
  if (!data) notFound();
  const [payments, docs] = await Promise.all([paymentsForEnquiry(id), documentsForEnquiry(id)]);
  const { row: e, events } = data;
  const isQuote = e.kind === "quote";
  const mailSubject = encodeURIComponent(`Ihre Anfrage ${e.reference}${e.event_date ? ` für den ${dateDe(e.event_date)}` : ""}`);

  const facts: [string, React.ReactNode][] = isQuote
    ? [
        ["Anlass", labelFor(OCCASIONS, e.occasion)],
        ["Datum", <>{dateDe(e.event_date)}{e.event_time ? `, ${e.event_time} Uhr` : ""}</>],
        ["Gäste", e.guests],
        ["Ort", <>{e.postal_code} {e.city} {e.in_delivery_area === false ? <span className="text-terracotta">(außerhalb Liefergebiet)</span> : e.in_delivery_area ? <span className="text-olive-dark">(im Liefergebiet)</span> : null}</>],
        ["Service", labelFor(SERVICE_LEVELS, e.service_level)],
        ["Formate", e.formats.length ? e.formats.map((f) => labelFor(FORMATS, f)).join(", ") : "–"],
        ["Menü", e.package_name ?? "–"],
        ["Budget", e.budget ? labelFor(BUDGETS, e.budget) : "–"],
        ["Ernährung / Allergien", e.dietary_notes ?? "–"],
        ...detailLines(e.details ?? {}),
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/anfragen" className="text-sm font-semibold text-terracotta">← Alle Anfragen</Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl md:text-4xl">{e.name}</h1>
          <StatusBadge status={e.status} />
        </div>
        <p className="mt-1 text-ink-soft">{e.reference} · eingegangen {dateTimeDe(e.created_at)} · {isQuote ? "Angebotsanfrage" : "Kontaktnachricht"}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
            <h2 className="text-xl font-semibold">Kontakt</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[9rem_1fr]">
              <dt className="text-ink-soft">E-Mail</dt>
              <dd><a className="text-terracotta underline underline-offset-4" href={`mailto:${e.email}?subject=${mailSubject}`}>{e.email}</a></dd>
              {e.phone && (<><dt className="text-ink-soft">Telefon</dt><dd><a className="text-terracotta underline underline-offset-4" href={telHref(e.phone)}>{e.phone}</a></dd></>)}
              {e.company && (<><dt className="text-ink-soft">Firma</dt><dd>{e.company}</dd></>)}
            </dl>
          </section>

          {isQuote && (
            <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
              <h2 className="text-xl font-semibold">Veranstaltung</h2>
              <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[9rem_1fr]">
                {facts.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-ink-soft">{k}</dt>
                    <dd className="whitespace-pre-wrap">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {e.message && (
            <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
              <h2 className="text-xl font-semibold">Nachricht</h2>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed">{e.message}</p>
            </section>
          )}

          <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
            <h2 className="text-xl font-semibold">Verlauf</h2>
            <ol className="mt-4 space-y-3 border-l-2 border-sand pl-4">
              {events.map((ev) => (
                <li key={ev.id}>
                  <p className="font-medium">{ev.detail}</p>
                  <p className="text-sm text-ink-soft">{dateTimeDe(ev.created_at)}{ev.actor_name ? ` · ${ev.actor_name}` : ""}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-8">
          <section className="rounded-xl bg-white p-6 ring-1 ring-sand" aria-labelledby="docs-h">
            <h2 id="docs-h" className="text-xl font-semibold">Angebote & Rechnungen</h2>
            {docs.length > 0 && (
              <ul className="mt-4 divide-y divide-sand">
                {docs.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <Link href={`/admin/dokumente/${d.id}`} className="font-semibold text-terracotta underline underline-offset-4">
                      {d.kind === "offer" ? "Angebot" : "Rechnung"} {d.number ?? "(Entwurf)"}
                    </Link>
                    <span className="flex items-center gap-2 text-sm">
                      {euroDe(d.gross_cents)} <DocStatus status={d.status} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/admin/dokumente/neu?art=angebot&anfrage=${e.id}`} className="btn btn-primary !min-h-10 !py-2 text-sm">Angebot erstellen</Link>
              <Link href={`/admin/dokumente/neu?art=rechnung&anfrage=${e.id}`} className="btn btn-secondary !min-h-10 !py-2 text-sm">Rechnung erstellen</Link>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
            <h2 className="text-xl font-semibold">Bearbeiten</h2>
            <ActionForm action={updateEnquiryAction} className="mt-4 grid gap-4">
              <input type="hidden" name="id" value={e.id} />
              <div>
                <label htmlFor="status" className="field-label">Status</label>
                <select id="status" name="status" defaultValue={e.status} className="input">
                  {Object.entries(STATUS_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="quotedAmount" className="field-label">Angebotssumme (€, brutto)</label>
                <AInput id="quotedAmount" name="quotedAmount" inputMode="decimal" defaultValue={e.quoted_amount_cents !== null ? (e.quoted_amount_cents / 100).toFixed(2).replace(".", ",") : ""} placeholder="z. B. 2.450,00" />
                <FieldError name="quotedAmount" />
              </div>
              <div>
                <label htmlFor="internalNotes" className="field-label">Interne Notizen</label>
                <ATextarea id="internalNotes" name="internalNotes" rows={6} defaultValue={e.internal_notes} placeholder="Nur für das Team sichtbar" />
              </div>
              <SubmitButton>Speichern</SubmitButton>
            </ActionForm>
          </section>

          <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
            <h2 className="text-xl font-semibold">Zahlungen</h2>
            {payments.length > 0 && (
              <ul className="mt-4 divide-y divide-sand">
                {payments.map((p) => {
                  const link = `${siteUrl()}/zahlung/${p.token}`;
                  return (
                    <li key={p.id} className="py-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-medium">{p.description}</span>
                        <span className="font-semibold">{euro(p.amount_cents)}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                        <span className={`rounded-full px-2 py-0.5 font-semibold ${p.status === "paid" ? "bg-olive text-cream" : "bg-linen"}`}>{PAYMENT_STATUS_LABELS[p.status]}</span>
                        {p.paid_at && <span className="text-ink-soft">am {dateTimeDe(p.paid_at)}</span>}
                        {(p.status === "open" || p.status === "failed") && (
                          <>
                            <CopyButton text={link} />
                            <form action={cancelPaymentAction}>
                              <input type="hidden" name="paymentId" value={p.id} />
                              <ConfirmButton message="Diesen Zahlungslink stornieren?" className="text-sm text-ink-soft underline">Stornieren</ConfirmButton>
                            </form>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {paymentsEnabled() ? (
              <ActionForm action={createPaymentAction} resetOnSuccess className="mt-4 grid gap-3 border-t border-sand pt-4">
                <input type="hidden" name="id" value={e.id} />
                <div>
                  <label htmlFor="description" className="field-label">Bezeichnung</label>
                  <AInput id="description" name="description" defaultValue={`Anzahlung ${e.reference}`} />
                  <FieldError name="description" />
                </div>
                <div>
                  <label htmlFor="amount" className="field-label">Betrag (€)</label>
                  <AInput id="amount" name="amount" inputMode="decimal" placeholder="z. B. 500,00" />
                  <FieldError name="amount" />
                </div>
                <SubmitButton variant="secondary">Zahlungslink erstellen</SubmitButton>
                <p className="text-sm text-ink-soft">Den Link schicken Sie der Kundin bzw. dem Kunden per E-Mail. Der Status wird automatisch aktualisiert.</p>
              </ActionForm>
            ) : (
              <p className="mt-3 text-sm text-ink-soft">Online-Zahlungen sind nicht eingerichtet. Siehe Anleitung „Stripe einrichten“ in docs/DEPLOYMENT.md.</p>
            )}
          </section>

          {user.role === "owner" && (
            <section className="rounded-xl border border-[#a3261a]/25 bg-white p-6">
              <h2 className="text-xl font-semibold">Löschen</h2>
              <p className="mt-2 text-sm text-ink-soft">Entfernt die Anfrage mit Verlauf und Zahlungslinks endgültig – z. B. auf Löschwunsch nach DSGVO.</p>
              <form action={deleteEnquiryAction} className="mt-4">
                <input type="hidden" name="id" value={e.id} />
                <ConfirmButton message={`Anfrage ${e.reference} endgültig löschen?`} className="btn !min-h-10 !py-2 bg-[#a3261a] text-white hover:bg-[#7d1c12]">Endgültig löschen</ConfirmButton>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
