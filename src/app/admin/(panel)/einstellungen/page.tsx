import { createHash } from "node:crypto";
import { ActionForm, AInput, ATextarea, FieldError, SubmitButton } from "@/components/admin/action-form";
import { CopyField } from "@/components/admin/copy-field";
import { SmtpFields } from "@/components/admin/smtp-fields";
import { purgeOldEnquiriesAction, saveSettingsAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";
import { getBilling } from "@/lib/billing";
import { calendarFeedAction, saveBillingAction, saveRemindersAction, saveMailSettingsAction, saveMailTemplatesAction, sendConfirmationPreviewAction, testMailAction } from "@/lib/document-actions";
import { getMailTemplates } from "@/lib/mail-templates";
import { calendarFeedUrl, getCalendarToken } from "@/lib/calendar-feed";
import { CALENDAR_ALERT_OPTIONS, REMINDER_DAY_OPTIONS, getReminderSettings } from "@/lib/reminders";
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
  const [s, mailCfg, billing, transport, tpl] = await Promise.all([getSettings(), getMailSettings(), getBilling(), mailTransport(), getMailTemplates()]);
  const [calToken, rem] = await Promise.all([getCalendarToken(), getReminderSettings()]);
  const mailOn = transport !== null;
  // remount the template form and preview when the saved texts change (e.g. after "Standardtexte")
  const tplKey = createHash("sha1").update(JSON.stringify([tpl, s])).digest("hex");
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
            <F name="restaurantUrl" label="Website des Restaurants" value={s.restaurantUrl} placeholder="https://alsole.de" hint="Wird in der Fußzeile verlinkt" />
            <F name="googleProfileUrl" label="Google-Unternehmensprofil" value={s.googleProfileUrl} placeholder="https://maps.app.goo.gl/…" hint="Im Profil auf „Teilen“ → Link kopieren" />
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
            (z. B. Gmail, IONOS, Strato, Microsoft 365). Das Passwort wird verschlüsselt gespeichert und nie wieder angezeigt.
          </p>
        </div>
        <ActionForm action={saveMailSettingsAction} className="space-y-5">
          <label className="flex items-center gap-3 font-medium">
            <input type="checkbox" name="enabled" defaultChecked={mailCfg.enabled} className="h-5 w-5 accent-[var(--color-terracotta)]" />
            SMTP-Versand einschalten
          </label>
          <SmtpFields host={mailCfg.host} port={mailCfg.port} security={mailCfg.security} user={mailCfg.user} fromEmail={mailCfg.fromEmail} passwordSet={mailCfg.passwordSet} />
          <div className="grid gap-5 sm:grid-cols-2">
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

      <section id="email-texte" className="space-y-5 rounded-xl bg-white p-6 ring-1 ring-sand" aria-labelledby="tpl-h">
        <div>
          <h2 id="tpl-h" className="text-xl font-semibold">Bestätigungs-E-Mail an Kunden</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Diese E-Mail bekommt jeder Kunde direkt nach dem Absenden des Anfrageformulars – im Al-Sole-Design mit Logo, Foto und Ihren Kontaktdaten.
            Platzhalter: <code className="rounded bg-linen px-1">{"{name}"}</code> (voller Name), <code className="rounded bg-linen px-1">{"{vorname}"}</code>,{" "}
            <code className="rounded bg-linen px-1">{"{nummer}"}</code> (Anfragenummer).
          </p>
        </div>
        <ActionForm action={saveMailTemplatesAction} className="space-y-5">
          <div key={tplKey} className="space-y-5">
          <F name="confirmSubject" label="Betreff" value={tpl.confirmSubject} />
          <F name="confirmHeading" label="Überschrift" value={tpl.confirmHeading} hint="Große Zeile oben in der E-Mail – leer lassen zum Weglassen" />
          <F name="confirmGreeting" label="Anrede" value={tpl.confirmGreeting} />
          <div>
            <label htmlFor="confirmIntro" className="field-label">Text</label>
            <ATextarea id="confirmIntro" name="confirmIntro" rows={4} defaultValue={tpl.confirmIntro} />
            <FieldError name="confirmIntro" />
          </div>
          <label className="flex items-center gap-3 text-[0.95rem]">
            <input type="checkbox" name="confirmShowDetails" defaultChecked={tpl.confirmShowDetails} className="h-5 w-5 accent-[var(--color-terracotta)]" />
            Angaben des Kunden (Anlass, Datum, Gäste …) als Übersicht anzeigen
          </label>
          <div>
            <label htmlFor="confirmOutro" className="field-label">Text unter der Übersicht</label>
            <ATextarea id="confirmOutro" name="confirmOutro" rows={3} defaultValue={tpl.confirmOutro} />
            <FieldError name="confirmOutro" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <F name="confirmButtonLabel" label="Button-Text" value={tpl.confirmButtonLabel} hint="Leer = kein Button" />
            <F name="confirmButtonUrl" label="Button-Link" value={tpl.confirmButtonUrl} hint="z. B. /menues oder https://instagram.com/…" />
            <F name="signatureGreeting" label="Grußformel" value={tpl.signatureGreeting} />
            <F name="signatureName" label="Unterschrift" value={tpl.signatureName} placeholder={s.businessName} hint="z. B. „Maria & das Al-Sole-Team“ – leer = Firmenname" />
          </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <SubmitButton>Texte speichern</SubmitButton>
            <SubmitButton variant="secondary" name="reset" value="1" confirm="Alle Texte auf den Standard zurücksetzen?">Standardtexte</SubmitButton>
          </div>
        </ActionForm>
        <div className="border-t border-sand pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold">Vorschau (mit Beispieldaten)</h3>
            <a href="/admin/einstellungen/email-vorschau" target="_blank" className="text-sm font-medium text-terracotta underline underline-offset-4">In neuem Fenster öffnen</a>
          </div>
          <iframe key={tplKey} title="Vorschau der Bestätigungs-E-Mail" src="/admin/einstellungen/email-vorschau" className="mt-3 h-[44rem] w-full rounded-lg ring-1 ring-sand" />
          <ActionForm action={sendConfirmationPreviewAction} className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[16rem] flex-1">
              <label htmlFor="previewTo" className="field-label">Vorschau senden an</label>
              <AInput id="previewTo" name="previewTo" type="email" placeholder="leer = Ihre Login-E-Mail" />
              <FieldError name="previewTo" />
            </div>
            <SubmitButton variant="secondary">Vorschau senden</SubmitButton>
          </ActionForm>
        </div>
      </section>

      <section id="kalender" className="space-y-5 rounded-xl bg-white p-6 ring-1 ring-sand" aria-labelledby="cal-h">
        <div>
          <h2 id="cal-h" className="text-xl font-semibold">Buchungen im Kalender (Outlook, Google, iPhone)</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Alle Anfragen mit Status „Gebucht“ oder „Erledigt“ erscheinen als Termine in Ihrem Kalender – mit Uhrzeit, Gästezahl, Ort, Kontakt und Link zur Anfrage.
            Der Kalender aktualisiert sich selbst (je nach Programm alle 30 Minuten bis einige Stunden). Er ist nur lesbar: Änderungen machen Sie hier im Admin.
          </p>
        </div>
        <ActionForm action={calendarFeedAction} className="space-y-4">
          {calToken ? (
            <>
              <CopyField id="calendarUrl" label="Ihr privater Kalender-Link" value={calendarFeedUrl(calToken)} />
              <p className="field-hint">Geben Sie diesen Link nicht weiter – wer ihn kennt, sieht Ihre Buchungen mit Kundendaten. Falls doch: „Neuen Link erstellen“.</p>
              <div className="flex flex-wrap gap-3">
                <SubmitButton variant="secondary" name="op" value="rotate" confirm="Neuen Link erstellen? Der alte Link funktioniert dann nicht mehr.">Neuen Link erstellen</SubmitButton>
                <SubmitButton variant="secondary" name="op" value="off" confirm="Kalender-Link deaktivieren?">Deaktivieren</SubmitButton>
              </div>
            </>
          ) : (
            <SubmitButton name="op" value="on">Kalender-Link erstellen</SubmitButton>
          )}
        </ActionForm>
        <ActionForm action={saveRemindersAction} className="space-y-5 border-t border-sand pt-5">
          <h3 className="text-lg font-semibold">Erinnerungen</h3>
          <div>
            <label htmlFor="calendarAlert" className="field-label">Erinnerung im Kalender</label>
            <select id="calendarAlert" name="calendarAlert" defaultValue={rem.calendarAlert} className="input sm:max-w-xs" aria-describedby="calendarAlert-hint">
              {CALENDAR_ALERT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <p id="calendarAlert-hint" className="field-hint">
              Wird in den Kalender-Link geschrieben. iPhone/Apple übernimmt sie. Google Kalender und Outlook nutzen bei abonnierten Kalendern meist ihre eigenen Einstellungen –
              in Google: Kalendereinstellungen → „Al Sole – Buchungen“ → Terminbenachrichtigungen.
            </p>
          </div>
          <fieldset>
            <legend className="field-label">Erinnerungs-E-Mail an {s.notificationEmail ?? s.email ?? "(keine Benachrichtigungs-E-Mail hinterlegt)"}</legend>
            <label className="mt-1 flex items-center gap-2">
              <input type="checkbox" name="emailEnabled" defaultChecked={rem.emailEnabled} className="h-5 w-5" /> Erinnerungs-E-Mails senden (jeden Morgen, ca. 6–7 Uhr)
            </label>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {REMINDER_DAY_OPTIONS.map((o) => (
                <label key={o.value} className="flex items-center gap-2">
                  <input type="checkbox" name="emailDays" value={o.value} defaultChecked={rem.emailDays.includes(o.value)} className="h-5 w-5" /> {o.label}
                </label>
              ))}
            </div>
            <p className="field-hint">Betrifft Anfragen mit Status „Gebucht“. Jede Erinnerung wird nur einmal verschickt; mehrere Termine am selben Morgen kommen in einer E-Mail.</p>
          </fieldset>
          <div className="flex flex-wrap gap-3">
            <SubmitButton>Erinnerungen speichern</SubmitButton>
            <SubmitButton variant="secondary" name="op" value="run">Jetzt prüfen &amp; senden</SubmitButton>
          </div>
        </ActionForm>
        <details className="rounded-lg bg-cream/60 p-4 text-sm">
          <summary className="cursor-pointer font-semibold">So abonnieren Sie den Kalender</summary>
          <dl className="mt-3 space-y-3">
            <div><dt className="font-semibold">Outlook (Windows, klassisch)</dt><dd>Datei → Kontoeinstellungen → Kontoeinstellungen → Reiter „Internetkalender“ → Neu… → Link einfügen → OK.</dd></div>
            <div><dt className="font-semibold">Neues Outlook / Outlook im Web / Outlook.com</dt><dd>Kalender → Kalender hinzufügen → Aus dem Internet abonnieren → Link einfügen, Namen vergeben → Importieren. Erscheint dann auch in der Outlook-App auf dem Handy.</dd></div>
            <div><dt className="font-semibold">Google Kalender</dt><dd>calendar.google.com am Computer → links „Weitere Kalender“ → + → Per URL → Link einfügen → Kalender hinzufügen.</dd></div>
            <div><dt className="font-semibold">iPhone / iPad</dt><dd>Einstellungen → Kalender → Accounts → Account hinzufügen → Andere → Kalenderabo hinzufügen → Link einfügen.</dd></div>
          </dl>
        </details>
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
