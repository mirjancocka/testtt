import { ActionForm, AInput, ATextarea, FieldError, SubmitButton } from "@/components/admin/action-form";
import { purgeOldEnquiriesAction, saveSettingsAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";
import { paymentsEnabled } from "@/lib/payments";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Einstellungen" };

function F({ name, label, value, hint, type = "text", placeholder }: { name: string; label: string; value: string | number | null; hint?: string; type?: string; placeholder?: string }) {
  return (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      <AInput id={name} name={name} type={type} defaultValue={value ?? ""} placeholder={placeholder} />
      {hint && <p className="field-hint">{hint}</p>}
      <FieldError name={name} />
    </div>
  );
}

export default async function SettingsPage() {
  await requireUser("owner");
  const s = await getSettings();
  const mailOn = Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl">Einstellungen</h1>
        <p className="mt-1 text-ink-soft">Diese Angaben erscheinen auf der Website (Fußzeile, Kontakt, Impressum, Datenschutz und Google-Daten). Leere Felder werden nicht angezeigt.</p>
      </div>

      <ActionForm action={saveSettingsAction} className="space-y-8">
        <Section title="Unternehmen & Impressum">
          <F name="businessName" label="Name der Marke" value={s.businessName} />
          <F name="legalName" label="Rechtlicher Firmenname" value={s.legalName} placeholder="z. B. Al Sole Catering, Inh. Maria Muster" hint="Pflicht fürs Impressum" />
          <F name="owner" label="Inhaber/in bzw. Vertretungsberechtigte" value={s.owner} />
          <F name="street" label="Straße und Hausnummer" value={s.street} />
          <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
            <F name="postalCode" label="PLZ" value={s.postalCode} />
            <F name="city" label="Ort" value={s.city} />
          </div>
          <F name="vatId" label="USt-IdNr." value={s.vatId} hint="Nur falls vorhanden" />
          <F name="register" label="Registereintrag" value={s.register} placeholder="z. B. Amtsgericht Pinneberg, HRA 1234" hint="Nur falls im Handelsregister eingetragen" />
          <F name="supervisoryAuthority" label="Zuständige Behörde / Kammer" value={s.supervisoryAuthority} hint="Optional, z. B. Gewerbeaufsicht" />
        </Section>

        <Section title="Kontakt">
          <div className="grid gap-5 sm:grid-cols-2">
            <F name="phone" label="Telefon" value={s.phone} type="tel" />
            <F name="whatsapp" label="WhatsApp-Nummer" value={s.whatsapp} type="tel" hint="Leer lassen, wenn nicht gewünscht" />
            <F name="email" label="Öffentliche E-Mail" value={s.email} type="email" />
            <F name="notificationEmail" label="Anfragen senden an" value={s.notificationEmail} type="email" hint={mailOn ? "Leer = öffentliche E-Mail" : "E-Mail-Versand ist noch nicht eingerichtet (RESEND_API_KEY)"} />
          </div>
          <div>
            <label htmlFor="openingHours" className="field-label">Erreichbarkeit (eine Zeile je Eintrag)</label>
            <ATextarea id="openingHours" name="openingHours" rows={3} defaultValue={s.openingHours.join("\n")} placeholder={"Mo–Fr 9–18 Uhr\nSa nach Vereinbarung"} />
            <FieldError name="openingHours" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <F name="instagram" label="Instagram-Link" value={s.instagram} placeholder="https://instagram.com/…" />
            <F name="facebook" label="Facebook-Link" value={s.facebook} placeholder="https://facebook.com/…" />
          </div>
        </Section>

        <Section title="Anfragen & Liefergebiet">
          <div className="grid gap-5 sm:grid-cols-2">
            <F name="minLeadDays" label="Vorlauf in Tagen" value={s.minLeadDays} type="number" hint="Kürzere Termine werden als „kurzfristig“ markiert" />
            <F name="minGuests" label="Übliche Mindestgästezahl" value={s.minGuests} type="number" hint="Darunter sieht die Kundschaft einen Hinweis" />
          </div>
          <div>
            <label htmlFor="serviceAreas" className="field-label">Liefergebiet (eine Zeile je Gebiet: Name: PLZ, PLZ)</label>
            <ATextarea id="serviceAreas" name="serviceAreas" rows={10} defaultValue={s.serviceAreas.map((a) => `${a.name}: ${a.postalCodes.join(", ")}`).join("\n")} className="font-mono text-sm" />
            <FieldError name="serviceAreas" />
          </div>
          <div>
            <label htmlFor="deliveryNote" className="field-label">Hinweis unter dem Liefergebiet</label>
            <ATextarea id="deliveryNote" name="deliveryNote" rows={2} defaultValue={s.deliveryNote} />
          </div>
        </Section>
        <SubmitButton>Einstellungen speichern</SubmitButton>
      </ActionForm>

      <Section title="Systemstatus">
        <ul className="space-y-1 text-sm">
          <li>E-Mail-Versand: <strong>{mailOn ? "eingerichtet" : "nicht eingerichtet"}</strong></li>
          <li>Online-Zahlung (Stripe): <strong>{paymentsEnabled() ? "eingerichtet" : "nicht eingerichtet"}</strong></li>
          <li>Website-Adresse: <strong>{process.env.NEXT_PUBLIC_SITE_URL ?? "https://alsolecatering.de"}</strong></li>
        </ul>
      </Section>

      <Section title="Datenbereinigung">
        <p className="text-sm text-ink-soft">
          Löscht Anfragen, die seit über 24 Monaten nicht bearbeitet wurden und nicht gebucht sind (wie in der Datenschutzerklärung zugesagt). Gebuchte und erledigte Aufträge bleiben erhalten.
        </p>
        <ActionForm action={purgeOldEnquiriesAction} confirm="Alte Anfragen jetzt endgültig löschen?">
          <SubmitButton variant="secondary">Alte Anfragen löschen</SubmitButton>
        </ActionForm>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-xl bg-white p-6 ring-1 ring-sand">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
