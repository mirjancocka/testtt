import { ActionForm, AInput, ATextarea, FieldError, SubmitButton } from "@/components/admin/action-form";
import { purgeOldEnquiriesAction, saveSettingsAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";
import { getBilling } from "@/lib/billing";
import { saveBillingAction, saveMailSettingsAction, testMailAction } from "@/lib/document-actions";
import { mailTransport } from "@/lib/email";
import { getMailSettings } from "@/lib/mail-settings";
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
  const [s, mailCfg, billing, transport] = await Promise.all([getSettings(), getMailSettings(), getBilling(), mailTransport()]);
  const mailOn = transport !== null;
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
            <F name="notificationEmail" label="Anfragen senden an" value={s.notificationEmail} type="email" hint={mailOn ? "Leer = öffentliche E-Mail" : "E-Mail-Versand ist noch nicht eingerichtet (siehe SMTP unten)"} />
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

      <section id="smtp" className="space-y-5 rounded-xl bg-white p-6 ring-1 ring-sand" aria-labelledby="smtp-h">
        <div>
          <h2 id="smtp-h" className="text-xl font-semibold">E-Mail-Versand (SMTP)</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Über diesen Server werden Anfrage-Benachrichtigungen, Angebote und Rechnungen verschickt. Die Zugangsdaten finden Sie bei Ihrem E-Mail-Anbieter
            (z. B. IONOS, Strato, Google Workspace, Microsoft 365). Das Passwort wird verschlüsselt gespeichert und nie wieder angezeigt.
          </p>
        </div>
        <ActionForm action={saveMailSettingsAction} className="space-y-5">
          <label className="flex items-center gap-3 font-medium">
            <input type="checkbox" name="enabled" defaultChecked={mailCfg.enabled} className="h-5 w-5 accent-[var(--color-terracotta)]" />
            SMTP-Versand einschalten
          </label>
          <div className="grid gap-5 sm:grid-cols-[1fr_7rem_12rem]">
            <F name="host" label="SMTP-Server" value={mailCfg.host} placeholder="z. B. smtp.ionos.de" />
            <F name="port" label="Port" value={mailCfg.port} type="number" />
            <div>
              <label htmlFor="security" className="field-label">Verschlüsselung</label>
              <select id="security" name="security" defaultValue={mailCfg.security} className="input">
                <option value="starttls">STARTTLS (meist Port 587)</option>
                <option value="ssl">SSL/TLS (meist Port 465)</option>
                <option value="none">Keine (nur zum Testen)</option>
              </select>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <F name="user" label="Benutzername" value={mailCfg.user} placeholder="meist die E-Mail-Adresse" />
            <div>
              <label htmlFor="password" className="field-label">Passwort</label>
              <AInput id="password" name="password" type="password" autoComplete="new-password" placeholder={mailCfg.passwordSet ? "•••••••• (gespeichert – leer lassen zum Behalten)" : ""} />
              {mailCfg.passwordSet && (
                <label className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
                  <input type="checkbox" name="clearPassword" /> Gespeichertes Passwort entfernen
                </label>
              )}
            </div>
            <F name="fromEmail" label="Absender-E-Mail" value={mailCfg.fromEmail} type="email" placeholder="z. B. info@alsolecatering.de" hint="Muss zum SMTP-Konto gehören" />
            <F name="fromName" label="Absendername" value={mailCfg.fromName} />
            <F name="replyTo" label="Antworten an (optional)" value={mailCfg.replyTo} type="email" />
          </div>
          <label className="flex items-center gap-3 text-[0.95rem]">
            <input type="checkbox" name="bccSelf" defaultChecked={mailCfg.bccSelf} className="h-5 w-5 accent-[var(--color-terracotta)]" />
            Bei Angeboten und Rechnungen eine Kopie an mich (Antwort- bzw. Absenderadresse)
          </label>
          <SubmitButton>SMTP speichern & prüfen</SubmitButton>
        </ActionForm>
        <ActionForm action={testMailAction} className="flex flex-wrap items-end gap-3 border-t border-sand pt-5">
          <div className="min-w-[16rem] flex-1">
            <label htmlFor="testTo" className="field-label">Test-E-Mail senden an</label>
            <AInput id="testTo" name="testTo" type="email" placeholder="leer = Ihre Login-E-Mail" />
            <FieldError name="testTo" />
          </div>
          <SubmitButton variant="secondary">Test-E-Mail senden</SubmitButton>
        </ActionForm>
      </section>

      <section id="rechnungsdaten" className="space-y-5 rounded-xl bg-white p-6 ring-1 ring-sand" aria-labelledby="billing-h">
        <div>
          <h2 id="billing-h" className="text-xl font-semibold">Rechnungsdaten</h2>
          <p className="mt-1 text-sm text-ink-soft">Erscheinen auf Angeboten und Rechnungen. Firmenname, Anschrift und USt-IdNr. kommen aus „Unternehmen &amp; Impressum“ oben.</p>
        </div>
        <ActionForm action={saveBillingAction} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <F name="taxNumber" label="Steuernummer" value={billing.taxNumber} placeholder="z. B. 18/123/45678" hint="Pflicht auf Rechnungen, falls keine USt-IdNr. angegeben ist" />
            <F name="bankName" label="Bank" value={billing.bankName} />
            <F name="iban" label="IBAN" value={billing.iban} placeholder="DE00 0000 0000 0000 0000 00" />
            <F name="bic" label="BIC" value={billing.bic} />
            <F name="paymentTermDays" label="Zahlungsziel (Tage)" value={billing.paymentTermDays} type="number" />
            <F name="offerValidDays" label="Angebote gültig (Tage)" value={billing.offerValidDays} type="number" />
            <div>
              <label htmlFor="defaultVat" className="field-label">Standard-Steuersatz für Speisen</label>
              <select id="defaultVat" name="defaultVat" defaultValue={String(billing.defaultVat)} className="input">
                <option value="7">7 % (Speisen ohne Service, z. B. Lieferung)</option>
                <option value="19">19 % (mit Service / Restaurantleistung)</option>
              </select>
              <p className="field-hint">Getränke, Lieferung und Personal werden mit 19 % vorgeschlagen. Im Zweifel bitte mit der Steuerberatung klären.</p>
            </div>
          </div>
          <label className="flex items-start gap-3 text-[0.95rem]">
            <input type="checkbox" name="smallBusiness" defaultChecked={billing.smallBusiness} className="mt-1 h-5 w-5 accent-[var(--color-terracotta)]" />
            <span>Kleinunternehmerregelung (§ 19 UStG) – keine Umsatzsteuer ausweisen</span>
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            {([["offerIntro", "Angebot: Einleitung", billing.offerIntro], ["offerClosing", "Angebot: Schlusstext", billing.offerClosing], ["invoiceIntro", "Rechnung: Einleitung", billing.invoiceIntro], ["invoiceClosing", "Rechnung: Schlusstext", billing.invoiceClosing]] as const).map(([n, l, v]) => (
              <div key={n}>
                <label htmlFor={n} className="field-label">{l}</label>
                <ATextarea id={n} name={n} rows={3} defaultValue={v} />
                <FieldError name={n} />
              </div>
            ))}
          </div>
          <SubmitButton>Rechnungsdaten speichern</SubmitButton>
        </ActionForm>
      </section>

      <Section title="Systemstatus">
        <ul className="space-y-1 text-sm">
          <li>E-Mail-Versand: <strong>{transport === "smtp" ? `eingerichtet (SMTP${mailCfg.enabled ? `: ${mailCfg.host}` : ", Umgebungsvariablen"})` : transport === "resend" ? "eingerichtet (Resend)" : "nicht eingerichtet"}</strong></li>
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
