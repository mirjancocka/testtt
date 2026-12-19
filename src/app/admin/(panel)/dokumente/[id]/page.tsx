import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, AInput, ATextarea, ConfirmButton, CopyButton, FieldError, SubmitButton } from "@/components/admin/action-form";
import { DocStatus } from "@/components/admin/doc-status";
import { DocumentEditor } from "@/components/admin/document-editor";
import { requireUser } from "@/lib/auth";
import { cancelInvoiceAction, copyDocumentAction, correctDocumentAction, deleteDraftAction, sendDocumentAction, setDocumentStatusAction } from "@/lib/document-actions";
import { defaultMail } from "@/lib/document-mail";
import { computeTotals, euroDe, qtyDe } from "@/lib/document-math";
import { editorContext, valuesFromRow } from "@/lib/document-prefill";
import { documentLink, getDocument } from "@/lib/documents";
import { mailTransport } from "@/lib/email";
import { brochuresForOffer, currentBrochures } from "@/lib/brochures";
import { getPublishedPackages } from "@/lib/packages";
import { dateDe, dateTimeDe } from "@/lib/format";

export const metadata = { title: "Dokument" };

type SP = Promise<{ gespeichert?: string; abgeschlossen?: string; kopie?: string; storno?: string; korrektur?: string; hinweis?: string }>;

export default async function DocumentPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const user = await requireUser();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const data = await getDocument(id);
  if (!data) notFound();
  const { row: d, events, children } = data;
  const label = d.kind === "offer" ? "Angebot" : d.title.startsWith("Stornorechnung") ? "Stornorechnung" : "Rechnung";
  const isDraft = d.status === "draft";
  const notice =
    (sp.gespeichert && "Entwurf gespeichert.") ||
    (sp.abgeschlossen && `${label} ${d.number} abgeschlossen. Sie können es jetzt an die Kundin bzw. den Kunden senden.`) ||
    (sp.kopie && "Kopie als neuer Entwurf erstellt.") ||
    (sp.korrektur &&
      (d.kind === "invoice"
        ? `Korrektur-Entwurf erstellt. Die alte Rechnung ${d.source_number ?? ""} wurde storniert (Stornorechnung erstellt). Ändern Sie jetzt, was nötig ist, schließen Sie die Rechnung ab und senden Sie sie – die Stornorechnung wird automatisch mitgeschickt.`
        : `Neue Version erstellt. Das alte Angebot ${d.source_number ?? ""} ist zurückgezogen und kann nicht mehr angenommen werden. Ändern Sie jetzt, was nötig ist, und senden Sie die neue Version.`)) ||
    (sp.storno && "Stornorechnung erstellt – die ursprüngliche Rechnung ist als storniert markiert.") ||
    null;

  const header = (
    <div>
      <Link href={d.enquiry_id ? `/admin/anfragen/${d.enquiry_id}` : "/admin/dokumente"} className="text-sm font-semibold text-terracotta">
        ← {d.enquiry_id ? `Zur Anfrage ${d.enquiry_reference}` : "Alle Dokumente"}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl md:text-4xl">{label} {d.number ?? "(Entwurf)"}</h1>
        <DocStatus status={d.status} />
      </div>
      <p className="mt-1 text-ink-soft">
        {d.customer_name}{d.customer_company ? `, ${d.customer_company}` : ""} · {euroDe(d.gross_cents)}
        {d.source_number && <> · aus {d.source_number}</>}
      </p>
      {notice && <p role="status" className="mt-4 rounded-lg bg-olive/10 px-4 py-3 text-olive-dark">{notice}</p>}
      {sp.hinweis && <p role="alert" className="mt-4 rounded-lg bg-[#a3261a]/8 px-4 py-3 text-[#7d1c12]">{sp.hinweis}</p>}
    </div>
  );

  if (isDraft) {
    const ctx = await editorContext();
    return (
      <div className="max-w-4xl space-y-6">
        {header}
        <div className="flex flex-wrap gap-3">
          <a href={`/admin/dokumente/${d.id}/pdf`} target="_blank" rel="noopener" className="btn btn-secondary !min-h-10 !py-2 text-sm">PDF-Vorschau</a>
          <form action={deleteDraftAction}>
            <input type="hidden" name="id" value={d.id} />
            <ConfirmButton message="Diesen Entwurf löschen?" className="btn !min-h-10 !py-2 text-sm text-[#7d1c12] ring-1 ring-[#a3261a]/30">Entwurf löschen</ConfirmButton>
          </form>
        </div>
        <DocumentEditor values={valuesFromRow(d)} packages={ctx.packages} guests={null} defaultVat={ctx.defaultVat} smallBusiness={ctx.billing.smallBusiness} />
      </div>
    );
  }

  const [mail, transport, packages] = await Promise.all([defaultMail(d), mailTransport(), getPublishedPackages()]);
  const allBrochures = currentBrochures(packages);
  const matching = d.kind === "offer" ? brochuresForOffer(d, allBrochures) : [];
  const brochures = [...allBrochures].sort((a, b) => Number(matching.includes(b.slug)) - Number(matching.includes(a.slug)));
  const totals = computeTotals(d.items, d.prices_gross, d.small_business);
  const link = documentLink(d);
  const statusButtons: { status: string; label: string }[] =
    d.kind === "offer"
      ? d.status === "open"
        ? [{ status: "accepted", label: "Als angenommen markieren" }, { status: "declined", label: "Als abgelehnt markieren" }]
        : d.status === "accepted" || d.status === "declined"
          ? [{ status: "open", label: "Wieder auf offen setzen" }]
          : []
      : d.status === "open"
        ? [{ status: "paid", label: "Als bezahlt markieren" }]
        : d.status === "paid"
          ? [{ status: "open", label: "Wieder auf offen setzen" }]
          : [];

  return (
    <div className="space-y-8">
      {header}
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">{d.title || label}</h2>
              <a href={`/admin/dokumente/${d.id}/pdf`} target="_blank" rel="noopener" className="btn btn-secondary !min-h-10 !py-2 text-sm">PDF öffnen</a>
            </div>
            <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
              <dt className="text-ink-soft">Datum</dt><dd>{dateDe(d.issue_date)}</dd>
              {d.service_date && (<><dt className="text-ink-soft">{d.kind === "offer" ? "Veranstaltung" : "Leistungsdatum"}</dt><dd>{d.service_date}</dd></>)}
              {d.valid_until && (<><dt className="text-ink-soft">Gültig bis</dt><dd>{dateDe(d.valid_until)}</dd></>)}
              {d.due_date && (<><dt className="text-ink-soft">Zahlbar bis</dt><dd>{dateDe(d.due_date)}</dd></>)}
              <dt className="text-ink-soft">Empfänger</dt>
              <dd className="whitespace-pre-line">{[d.customer_company, d.customer_name, d.customer_street, [d.customer_postal_code, d.customer_city].filter(Boolean).join(" ")].filter(Boolean).join("\n")}</dd>
              {d.sent_at && (<><dt className="text-ink-soft">Zuletzt gesendet</dt><dd>{dateTimeDe(d.sent_at)}</dd></>)}
              {d.sent_at && (
                <>
                  <dt className="text-ink-soft">E-Mail geöffnet</dt>
                  <dd>
                    {d.email_opened_at
                      ? <>Ja, {dateTimeDe(d.email_opened_at)}{d.email_open_count > 1 && <span className="text-ink-soft"> · {d.email_open_count}× · zuletzt {dateTimeDe(d.email_last_opened_at!)}</span>}</>
                      : <span className="text-ink-soft">Noch nicht erkannt</span>}
                  </dd>
                </>
              )}
              {(d.sent_at || d.viewed_at) && (
                <>
                  <dt className="text-ink-soft">Online angesehen</dt>
                  <dd>
                    {d.viewed_at
                      ? <>Ja, {dateTimeDe(d.viewed_at)}{d.view_count > 1 && <span className="text-ink-soft"> · {d.view_count}× · zuletzt {dateTimeDe(d.last_viewed_at!)}</span>}</>
                      : <span className="text-ink-soft">Noch nicht</span>}
                  </dd>
                </>
              )}
              {d.accepted_at && (<><dt className="text-ink-soft">Angenommen</dt><dd>{dateTimeDe(d.accepted_at)}{d.accepted_by ? ` von ${d.accepted_by}` : ""}</dd></>)}
              {d.accepted_signature && (
                <>
                  <dt className="text-ink-soft">Unterschrift</dt>
                  <dd>
                    {/* eslint-disable-next-line @next/next/no-img-element -- stored data URL */}
                    <img src={d.accepted_signature} alt={`Unterschrift von ${d.accepted_by ?? "Kunde"}`} data-testid="signature-image" className="h-20 w-auto max-w-full rounded-lg bg-white p-2 ring-1 ring-sand" />
                    <span className="mt-1 block text-xs text-ink-soft">{d.accepted_signature_kind === "typed" ? "Name als Unterschrift eingegeben" : "Handschriftlich auf dem Bildschirm"}</span>
                  </dd>
                </>
              )}
              {d.paid_at && (<><dt className="text-ink-soft">Bezahlt</dt><dd>{dateTimeDe(d.paid_at)}</dd></>)}
            </dl>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="border-b border-sand text-xs uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-semibold">Position</th>
                    <th scope="col" className="py-2 pr-3 text-right font-semibold">Menge</th>
                    <th scope="col" className="py-2 pr-3 text-right font-semibold">Einzelpreis</th>
                    <th scope="col" className="py-2 text-right font-semibold">Gesamt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/70">
                  {d.items.map((it, i) => (
                    <tr key={i}>
                      <td className="py-2 pr-3 whitespace-pre-line">{it.description}{!d.small_business && <span className="text-ink-soft"> · {it.vatRate} %</span>}</td>
                      <td className="py-2 pr-3 text-right whitespace-nowrap">{qtyDe(it.quantity)} {it.unit}</td>
                      <td className="py-2 pr-3 text-right whitespace-nowrap">{euroDe(it.unitPriceCents)}</td>
                      <td className="py-2 text-right font-semibold whitespace-nowrap">{euroDe(totals.lineTotals[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="mt-4 ml-auto max-w-xs space-y-1 text-sm">
              {!d.small_business && (
                <>
                  <div className="flex justify-between text-ink-soft"><dt>Netto</dt><dd>{euroDe(d.net_cents)}</dd></div>
                  <div className="flex justify-between text-ink-soft"><dt>USt.</dt><dd>{euroDe(d.vat_cents)}</dd></div>
                </>
              )}
              <div className="flex justify-between border-t border-ink pt-1 text-base font-semibold"><dt>{d.prices_gross || d.small_business ? "Gesamt" : "Gesamt brutto"}</dt><dd>{euroDe(d.gross_cents)}</dd></div>
            </dl>
          </section>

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
          {d.status !== "cancelled" && (
            <section className="rounded-xl bg-white p-6 ring-1 ring-sand" aria-labelledby="senden">
              <h2 id="senden" className="text-xl font-semibold">An Kunden senden</h2>
              {!transport && (
                <p className="mt-3 rounded-lg bg-saffron/15 p-3 text-sm">
                  E-Mail-Versand ist noch nicht eingerichtet.{" "}
                  {user.role === "owner" ? <Link href="/admin/einstellungen#smtp" className="font-semibold underline">SMTP einrichten</Link> : "Bitte die Inhaberin / den Inhaber bitten, SMTP einzurichten."}{" "}
                  Bis dahin können Sie das PDF herunterladen oder den Kundenlink unten weitergeben.
                </p>
              )}
              <ActionForm action={sendDocumentAction} className="mt-4 grid gap-3">
                <input type="hidden" name="id" value={d.id} />
                <div>
                  <label htmlFor="to" className="field-label">An</label>
                  <AInput id="to" name="to" type="email" defaultValue={d.customer_email ?? ""} />
                  <FieldError name="to" />
                </div>
                <div>
                  <label htmlFor="subject" className="field-label">Betreff</label>
                  <AInput id="subject" name="subject" defaultValue={mail.subject} />
                  <FieldError name="subject" />
                </div>
                <div>
                  <label htmlFor="text" className="field-label">Nachricht</label>
                  <ATextarea id="text" name="text" rows={12} defaultValue={mail.text} className="text-sm" />
                  <p className="field-hint">{"{link}"} wird durch den Kundenlink ersetzt. Das PDF wird angehängt.</p>
                  <FieldError name="text" />
                </div>
                <fieldset className="rounded-lg border border-sand p-4">
                  <legend className="px-1 text-sm font-semibold">Zusätzlich anhängen</legend>
                  {d.kind === "offer" && (
                    <div className="mb-3 border-b border-sand pb-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="offerBrochure" value="1" defaultChecked className="size-4 accent-terracotta" />
                        <span>Angebotsbroschüre mit Fotos</span>
                        <a href={`/admin/dokumente/${d.id}/broschuere`} target="_blank" rel="noopener" className="text-ink-soft underline underline-offset-2">ansehen<span className="sr-only"> (Angebotsbroschüre, PDF)</span></a>
                      </label>
                      <p className="field-hint mt-1">Wird aus diesem Angebot erstellt: Titel, Einleitung, Positionen, Preise und Schlusstext.</p>
                    </div>
                  )}
                  {d.kind === "offer" && (brochures.length > 0 ? (
                    <ul className="grid gap-2">
                      {brochures.map((b) => (
                        <li key={b.slug}>
                          <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" name="brochure" value={b.slug} defaultChecked={matching.includes(b.slug)} className="size-4 accent-terracotta" />
                            <span>
                              Broschüre {b.name}
                              {matching.includes(b.slug) && <span className="ml-2 rounded-full bg-linen px-2 py-0.5 text-xs text-ink-soft">passt zum Angebot</span>}
                            </span>
                            <a href={b.href} target="_blank" rel="noopener" className="text-ink-soft underline underline-offset-2">ansehen<span className="sr-only"> (Broschüre {b.name}, PDF)</span></a>
                          </label>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-ink-soft">Keine aktuelle Menü-Broschüre vorhanden.</p>
                  ))}
                  {matching.length > 0 && (
                    <p className="field-hint mt-2">Die passende Broschüre ist schon ausgewählt. Haken entfernen, wenn sie nicht mitgeschickt werden soll.</p>
                  )}
                  <div className={d.kind === "offer" ? "mt-4" : undefined}>
                    <label htmlFor="extraPdf" className="field-label">Eigene PDF (z. B. individuelles Angebot)</label>
                    <input
                      id="extraPdf"
                      name="extraPdf"
                      type="file"
                      accept="application/pdf,.pdf"
                      multiple
                      aria-describedby="extraPdf-hint"
                      className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-linen file:px-3 file:py-2 file:font-semibold"
                    />
                    <p id="extraPdf-hint" className="field-hint">Bis zu 3 PDFs, zusammen höchstens 3,5 MB.</p>
                    <FieldError name="extraPdf" />
                  </div>
                </fieldset>
                <SubmitButton>{d.sent_at ? "Erneut senden" : `${label} senden`}</SubmitButton>
              </ActionForm>
            </section>
          )}

          <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
            <h2 className="text-xl font-semibold">Kundenlink</h2>
            <p className="mt-2 text-sm text-ink-soft">
              {d.kind === "offer" ? "Hier kann der Kunde das Angebot ansehen, herunterladen und annehmen." : "Hier kann der Kunde die Rechnung ansehen und herunterladen."}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a href={link} target="_blank" rel="noopener" className="text-sm font-semibold text-terracotta underline underline-offset-4">Öffnen</a>
              <CopyButton text={link} />
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
            <h2 className="text-xl font-semibold">Aktionen</h2>
            <div className="mt-4 flex flex-col items-start gap-3">
              {statusButtons.map((b) => (
                <form key={b.status} action={setDocumentStatusAction}>
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="status" value={b.status} />
                  <button type="submit" className="btn btn-secondary !min-h-10 !py-2 text-sm">{b.label}</button>
                </form>
              ))}
              {!isDraft && d.status !== "cancelled" && !d.title.startsWith("Stornorechnung") && user.role === "owner" && (
                <form action={correctDocumentAction} className="w-full rounded-lg bg-cream/60 p-4">
                  <input type="hidden" name="id" value={d.id} />
                  <ConfirmButton
                    message={
                      d.kind === "invoice"
                        ? `Rechnung ${d.number} korrigieren?\n\nRechtlich darf eine verschickte Rechnung nicht geändert werden. Deshalb wird sie storniert (Stornorechnung mit eigener Nummer) und Sie erhalten eine bearbeitbare Kopie als neue Rechnung.`
                        : `Angebot ${d.number} ändern?\n\nDas aktuelle Angebot wird zurückgezogen (der Kunde kann es nicht mehr annehmen) und Sie erhalten eine bearbeitbare neue Version.`
                    }
                    className="btn btn-primary !min-h-10 !py-2 text-sm"
                  >
                    {d.kind === "invoice" ? "Rechnung korrigieren" : "Angebot ändern"}
                  </ConfirmButton>
                  <p className="mt-2 text-xs text-ink-soft">
                    {d.kind === "invoice" ? "Storniert diese Rechnung und öffnet eine bearbeitbare Kopie." : "Zieht dieses Angebot zurück und öffnet eine bearbeitbare neue Version."}
                  </p>
                </form>
              )}
              {d.kind === "offer" && (
                <form action={copyDocumentAction}>
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="kind" value="invoice" />
                  <button type="submit" className="btn btn-primary !min-h-10 !py-2 text-sm">Rechnung aus Angebot erstellen</button>
                </form>
              )}
              {!d.title.startsWith("Stornorechnung") && (
                <form action={copyDocumentAction}>
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="kind" value={d.kind} />
                  <button type="submit" className="btn btn-secondary !min-h-10 !py-2 text-sm">Als neuen Entwurf kopieren</button>
                </form>
              )}
              {d.kind === "invoice" && d.status !== "cancelled" && !d.title.startsWith("Stornorechnung") && user.role === "owner" && (
                <form action={cancelInvoiceAction}>
                  <input type="hidden" name="id" value={d.id} />
                  <ConfirmButton message={`Rechnung ${d.number} stornieren? Es wird eine Stornorechnung mit eigener Nummer erstellt.`} className="text-sm font-semibold text-[#7d1c12] underline underline-offset-4">
                    Rechnung stornieren
                  </ConfirmButton>
                </form>
              )}
            </div>
            {children.length > 0 && (
              <div className="mt-5 border-t border-sand pt-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-soft">Daraus erstellt</h3>
                <ul className="mt-2 space-y-1 text-sm">
                  {children.map((c) => (
                    <li key={c.id}>
                      <Link href={`/admin/dokumente/${c.id}`} className="font-semibold text-terracotta underline underline-offset-4">
                        {c.kind === "offer" ? "Angebot" : "Rechnung"} {c.number ?? "(Entwurf)"}
                      </Link>{" "}
                      <DocStatus status={c.status} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
