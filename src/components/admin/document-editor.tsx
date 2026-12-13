"use client";

import { useMemo, useRef, useState } from "react";
import { saveDocumentAction } from "@/lib/document-actions";
import { centsToInput, computeTotals, euroDe, parseEuro, type DocItem, type VatRate } from "@/lib/document-math";
import { ActionForm, AInput, ATextarea, FieldError, SubmitButton } from "./action-form";
import { menuAsText } from "@/lib/menu-format";

export type EditorValues = {
  id?: string;
  kind: "offer" | "invoice";
  enquiryId: string | null;
  customerName: string;
  customerCompany: string;
  customerStreet: string;
  customerPostalCode: string;
  customerCity: string;
  customerEmail: string;
  title: string;
  intro: string;
  closing: string;
  issueDate: string;
  serviceDate: string;
  dueDate: string;
  validUntil: string;
  pricesGross: boolean;
  items: DocItem[];
};

export type PackageOption = { id: string; name: string; summary: string; items: string[]; priceCents: number | null };

type Row = { key: number; description: string; quantity: string; unit: string; price: string; vatRate: VatRate };

const UNITS = ["Pers.", "Stk.", "Std.", "pauschal", "Liter", "Fl.", "Tag"];
const toRow = (it: DocItem, key: number): Row => ({
  key,
  description: it.description,
  quantity: String(it.quantity).replace(".", ","),
  unit: it.unit,
  price: centsToInput(it.unitPriceCents),
  vatRate: it.vatRate,
});

function toItem(r: Row): DocItem | null {
  const q = Number(r.quantity.replace(/\./g, "").replace(",", "."));
  const p = parseEuro(r.price || "0");
  if (!r.description.trim() || !Number.isFinite(q) || q === 0 || !Number.isFinite(p)) return null;
  return { description: r.description.trim(), quantity: q, unit: r.unit.trim(), unitPriceCents: p, vatRate: r.vatRate };
}

export function DocumentEditor({
  values,
  packages,
  guests,
  defaultVat,
  smallBusiness,
}: {
  values: EditorValues;
  packages: PackageOption[];
  guests: number | null;
  defaultVat: VatRate;
  smallBusiness: boolean;
}) {
  const [rows, setRows] = useState<Row[]>(() => values.items.map((it, i) => toRow(it, i + 1)));
  const nextKey = useRef(values.items.length + 1);
  const [pricesGross, setPricesGross] = useState(values.pricesGross);
  const items = useMemo(() => rows.map(toItem), [rows]);
  const valid = items.filter((x): x is DocItem => x !== null);
  const totals = computeTotals(valid, pricesGross, smallBusiness);
  const isOffer = values.kind === "offer";

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = [...rs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  const add = (r: Partial<Row> = {}) =>
    setRows((rs) => [...rs, { key: nextKey.current++, description: "", quantity: guests ? String(guests) : "1", unit: "Pers.", price: "", vatRate: defaultVat, ...r }]);

  const addPackage = (id: string) => {
    const p = packages.find((x) => x.id === id);
    if (!p) return;
    const desc = [p.name, p.items.length ? menuAsText(p.items) : p.summary].filter(Boolean).join("\n");
    add({ description: desc, price: p.priceCents !== null ? centsToInput(p.priceCents) : "", unit: "Pers." });
  };

  return (
    <ActionForm action={saveDocumentAction} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <input type="hidden" name="kind" value={values.kind} />
      <input type="hidden" name="enquiryId" value={values.enquiryId ?? ""} />
      <input type="hidden" name="items" value={JSON.stringify(valid)} />

      <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
        <h2 className="text-xl font-semibold">{isOffer ? "Kunde" : "Rechnungsempfänger"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field name="customerName" label="Name" value={values.customerName} required />
          <Field name="customerCompany" label="Firma (optional)" value={values.customerCompany} />
          <Field name="customerStreet" label="Straße und Hausnummer" value={values.customerStreet} hint={isOffer ? undefined : "Pflicht auf Rechnungen"} />
          <div className="grid grid-cols-[7rem_1fr] gap-3">
            <Field name="customerPostalCode" label="PLZ" value={values.customerPostalCode} />
            <Field name="customerCity" label="Ort" value={values.customerCity} />
          </div>
          <Field name="customerEmail" label="E-Mail" value={values.customerEmail} type="email" />
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
        <h2 className="text-xl font-semibold">{isOffer ? "Angebot" : "Rechnung"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field name="title" label="Betreff" value={values.title} placeholder="z. B. Catering Hochzeit am 12.06.2027" />
          </div>
          <Field name="issueDate" label={isOffer ? "Angebotsdatum" : "Rechnungsdatum"} value={values.issueDate} type="date" />
          <Field
            name="serviceDate"
            label={isOffer ? "Veranstaltung (Datum)" : "Leistungsdatum"}
            value={values.serviceDate}
            placeholder="z. B. 12.06.2027"
            hint={isOffer ? undefined : "Pflicht auf Rechnungen (Tag oder Zeitraum der Leistung)"}
          />
          {isOffer ? (
            <Field name="validUntil" label="Gültig bis" value={values.validUntil} type="date" hint="Leer = Standard aus den Rechnungsdaten" />
          ) : (
            <Field name="dueDate" label="Zahlbar bis" value={values.dueDate} type="date" hint="Leer = Standard-Zahlungsziel" />
          )}
          <div>
            <label htmlFor="pricesGross" className="field-label">Preise eingeben als</label>
            <select id="pricesGross" name="pricesGross" className="input" value={pricesGross ? "gross" : "net"} onChange={(e) => setPricesGross(e.target.value === "gross")} disabled={smallBusiness}>
              <option value="gross">Bruttopreise (inkl. USt.) – Privatkunden</option>
              <option value="net">Nettopreise (zzgl. USt.) – Firmenkunden</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor="intro" className="field-label">Einleitung</label>
          <ATextarea id="intro" name="intro" rows={3} defaultValue={values.intro} />
          <p className="field-hint">Die Anrede „Guten Tag [Name],“ wird automatisch davor gesetzt.</p>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold">Positionen</h2>
          {packages.length > 0 && (
            <div>
              <label htmlFor="addPackage" className="field-label text-sm">Aus Menü übernehmen</label>
              <select
                id="addPackage"
                className="input !min-h-10"
                value=""
                onChange={(e) => {
                  addPackage(e.target.value);
                  e.target.value = "";
                }}
              >
                <option value="">Menü wählen …</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}{p.priceCents !== null ? ` (${euroDe(p.priceCents)} p. P.)` : ""}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {rows.length === 0 && <p className="mt-4 rounded-lg border border-dashed border-sand p-5 text-center text-ink-soft">Noch keine Positionen.</p>}
        <ol className="mt-4 space-y-4">
          {rows.map((r, i) => {
            const it = items[i];
            const id = `pos-${r.key}`;
            return (
              <li key={r.key} className="rounded-lg border border-sand p-4" aria-label={`Position ${i + 1}`}>
                <div className="grid gap-3 md:grid-cols-[1fr_6rem_7rem_8rem_6rem]">
                  <div>
                    <label htmlFor={`${id}-d`} className="field-label text-sm">Beschreibung</label>
                    <textarea id={`${id}-d`} rows={2} className="input" value={r.description} onChange={(e) => update(r.key, { description: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor={`${id}-q`} className="field-label text-sm">Menge</label>
                    <input id={`${id}-q`} inputMode="decimal" className="input" value={r.quantity} onChange={(e) => update(r.key, { quantity: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor={`${id}-u`} className="field-label text-sm">Einheit</label>
                    <input id={`${id}-u`} list="units" className="input" value={r.unit} onChange={(e) => update(r.key, { unit: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor={`${id}-p`} className="field-label text-sm">Einzelpreis (€)</label>
                    <input id={`${id}-p`} inputMode="decimal" className="input" placeholder="0,00" value={r.price} onChange={(e) => update(r.key, { price: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor={`${id}-v`} className="field-label text-sm">USt.</label>
                    <select id={`${id}-v`} className="input" value={r.vatRate} disabled={smallBusiness} onChange={(e) => update(r.key, { vatRate: Number(e.target.value) as VatRate })}>
                      <option value={7}>7 %</option>
                      <option value={19}>19 %</option>
                      <option value={0}>0 %</option>
                    </select>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span className={it ? "font-semibold" : "text-terracotta"}>{it ? `Gesamt: ${euroDe(totals.lineTotals[valid.indexOf(it)] ?? 0)}` : "Unvollständig – wird nicht übernommen"}</span>
                  <span className="flex gap-2">
                    <button type="button" className="rounded-full bg-linen px-3 py-1" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Position ${i + 1} nach oben`}>↑</button>
                    <button type="button" className="rounded-full bg-linen px-3 py-1" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Position ${i + 1} nach unten`}>↓</button>
                    <button type="button" className="rounded-full bg-linen px-3 py-1 text-[#7d1c12]" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>Entfernen</button>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
        <datalist id="units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary !min-h-10 !py-2 text-sm" onClick={() => add()}>+ Position</button>
          <button type="button" className="btn btn-secondary !min-h-10 !py-2 text-sm" onClick={() => add({ description: "Lieferung, Auf- und Abbau", quantity: "1", unit: "pauschal", vatRate: 19 })}>+ Lieferung</button>
          <button type="button" className="btn btn-secondary !min-h-10 !py-2 text-sm" onClick={() => add({ description: "Servicepersonal", quantity: "1", unit: "Std.", vatRate: 19 })}>+ Servicepersonal</button>
        </div>
        <FieldError name="items" />

        <dl className="mt-6 ml-auto max-w-sm space-y-1 border-t border-sand pt-4 text-sm" aria-label="Summen">
          {smallBusiness ? (
            <p className="text-ink-soft">Kleinunternehmer: keine Umsatzsteuer (§ 19 UStG)</p>
          ) : (
            <>
              <Sum k="Summe netto" v={euroDe(totals.netCents)} />
              {totals.groups.filter((g) => g.rate > 0).map((g) => (
                <Sum key={g.rate} k={`${g.rate} % USt. auf ${euroDe(g.netCents)}`} v={euroDe(g.vatCents)} />
              ))}
            </>
          )}
          <div className="flex justify-between border-t border-ink pt-2 text-base font-semibold">
            <dt>Gesamtbetrag</dt>
            <dd data-testid="doc-total">{euroDe(totals.grossCents)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
        <label htmlFor="closing" className="field-label">Schlusstext</label>
        <ATextarea id="closing" name="closing" rows={3} defaultValue={values.closing} />
      </section>

      <div className="flex flex-wrap gap-3">
        <SubmitButton variant="secondary" name="intent" value="save">Entwurf speichern</SubmitButton>
        <SubmitButton
          name="intent"
          value="finalize"
          confirm={`${isOffer ? "Angebot" : "Rechnung"} jetzt abschließen? Es erhält eine feste Nummer und kann danach nicht mehr geändert werden (nur noch kopiert${isOffer ? "" : " oder storniert"}).`}
        >
          Abschließen & Nummer vergeben
        </SubmitButton>
      </div>
    </ActionForm>
  );
}

function Sum({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 text-ink-soft">
      <dt>{k}</dt>
      <dd className="text-ink">{v}</dd>
    </div>
  );
}

function Field({ name, label, value, type = "text", placeholder, hint, required }: { name: string; label: string; value: string; type?: string; placeholder?: string; hint?: string; required?: boolean }) {
  return (
    <div>
      <label htmlFor={name} className="field-label">{label}{required && <span className="text-terracotta"> *</span>}</label>
      <AInput id={name} name={name} type={type} defaultValue={value} placeholder={placeholder} />
      {hint && <p className="field-hint">{hint}</p>}
      <FieldError name={name} />
    </div>
  );
}
