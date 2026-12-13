import { PROVIDERS } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMetadata({ title: "Datenschutzerklärung", description: "Datenschutzerklärung von Al Sole Catering: welche Daten wir bei Anfragen verarbeiten, wie lange wir sie speichern und welche Rechte Sie haben.", path: "/datenschutz" });

export default async function DatenschutzPage() {
  const s = await getSettings();
  const emailOn = Boolean(process.env.RESEND_API_KEY);
  const paymentsOn = Boolean(process.env.STRIPE_SECRET_KEY);
  const gtmOn = Boolean(process.env.NEXT_PUBLIC_GTM_ID);
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="text-4xl md:text-5xl">Datenschutzerklärung</h1>
      <div className="prose-legal mt-8">
        <p>Stand: {PROVIDERS.lastUpdated}. Wir verarbeiten personenbezogene Daten nur, soweit es für den Betrieb dieser Website und die Bearbeitung Ihrer Anfragen erforderlich ist.</p>

        <h2>1. Verantwortlicher</h2>
        <p>
          {s.legalName ?? s.businessName}
          {s.street && <><br />{s.street}</>}
          {(s.postalCode || s.city) && <><br />{[s.postalCode, s.city].filter(Boolean).join(" ")}</>}
          {s.email && <><br />E-Mail: <a href={`mailto:${s.email}`}>{s.email}</a></>}
          {s.phone && <><br />Telefon: {s.phone}</>}
        </p>

        <h2>2. Aufruf der Website und Server-Logfiles</h2>
        <p>
          Beim Aufruf der Website verarbeitet unser Hosting-Anbieter technisch notwendige Daten (IP-Adresse, Zeitpunkt, aufgerufene Seite, Browser-Informationen), um die Website auszuliefern und ihre Sicherheit zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Die Logdaten werden vom Anbieter nach kurzer Zeit gelöscht.
        </p>
        <p>Hosting: {PROVIDERS.hosting.name}. {PROVIDERS.hosting.note} Mit dem Anbieter besteht ein Vertrag zur Auftragsverarbeitung.</p>

        <h2>3. Cookies und Tracking</h2>
        {gtmOn ? (
          <>
            <p>
              Ohne Ihre Einwilligung setzen wir keine Analyse-, Werbe- oder Tracking-Cookies ein. Technisch notwendig sind nur die Speicherung Ihrer
              Cookie-Auswahl im Browser (localStorage) und, im passwortgeschützten Verwaltungsbereich, ein Sitzungs-Cookie (§ 25 Abs. 2 TDDDG).
            </p>
            <p>
              <strong>Google Tag Manager und Google-Dienste (nur mit Einwilligung):</strong> Wenn Sie im Cookie-Hinweis auf „Akzeptieren“ klicken, laden wir
              den Google Tag Manager der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Darüber können Google Ads
              (Conversion-Messung und Remarketing) und Google Analytics eingebunden werden. Dabei werden Cookies gesetzt und Daten wie IP-Adresse,
              Geräte- und Browserinformationen, aufgerufene Seiten sowie die Information, dass eine Anfrage abgeschickt wurde (ohne Ihren Namen oder
              Ihre Kontaktdaten), an Google übertragen – auch an Google LLC in den USA. Google ist unter dem EU-US Data Privacy Framework zertifiziert.
              Zweck ist zu messen, wie Besucher unsere Website finden, und unsere Werbung zu verbessern. Rechtsgrundlage ist Ihre Einwilligung
              (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG).
            </p>
            <p>
              Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen, indem Sie unten auf der Seite „Cookie-Einstellungen“
              öffnen und „Ablehnen“ wählen. Mehr zum Umgang mit Daten bei Google: policies.google.com/privacy.
            </p>
          </>
        ) : (
          <p>
            Wir setzen auf dieser Website keine Analyse-, Werbe- oder Tracking-Cookies ein und binden keine Inhalte von Drittanbietern (etwa Karten oder Videos) ein, die beim Aufruf Daten übertragen. Lediglich im passwortgeschützten Verwaltungsbereich wird ein technisch notwendiges Sitzungs-Cookie gesetzt (§ 25 Abs. 2 TDDDG). Eine Einwilligungsabfrage ist daher nicht erforderlich.
          </p>
        )}

        <h2>4. Angebotsanfrage und Kontaktformular</h2>
        <p>
          Wenn Sie uns über das Anfrage- oder Kontaktformular schreiben, verarbeiten wir die von Ihnen angegebenen Daten (z. B. Name, E-Mail, Telefon, Firma, Veranstaltungsdaten, Ernährungswünsche und Ihre Nachricht), um Ihre Anfrage zu beantworten und Ihnen ein Angebot zu erstellen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen) sowie Art. 6 Abs. 1 lit. f DSGVO.
        </p>
        <p>
          Angaben zu Allergien oder Unverträglichkeiten können Gesundheitsdaten sein. Wir verarbeiten sie ausschließlich, um Speisen für Sie und Ihre Gäste sicher zuzubereiten, auf Grundlage Ihrer ausdrücklichen Einwilligung (Art. 9 Abs. 2 lit. a DSGVO), die Sie jederzeit widerrufen können. Bitte geben Sie nur an, was für die Planung nötig ist – Namen einzelner Gäste brauchen wir dafür nicht.
        </p>
        <p>
          Zum Schutz vor Missbrauch speichern wir für kurze Zeit eine nicht rückrechenbare Kennung (Hash) Ihrer IP-Adresse, um die Zahl der Anfragen zu begrenzen; diese Daten werden spätestens nach 24 Stunden gelöscht.
        </p>
        <p>Die Anfragedaten werden in einer Datenbank gespeichert. Anbieter: {PROVIDERS.database.name}. {PROVIDERS.database.note}</p>

        {emailOn && (
          <>
            <h2>5. E-Mail-Versand</h2>
            <p>
              Für den Versand von Eingangsbestätigungen und Benachrichtigungen nutzen wir {PROVIDERS.email.name}. Dabei werden Ihre E-Mail-Adresse und der Inhalt der Nachricht verarbeitet. {PROVIDERS.email.note}
            </p>
          </>
        )}

        {paymentsOn && (
          <>
            <h2>{emailOn ? "6" : "5"}. Online-Zahlung</h2>
            <p>
              Wenn Sie eine Anzahlung oder Rechnung über unseren Zahlungslink online bezahlen, werden Sie zu {PROVIDERS.payments.name} weitergeleitet. Stripe verarbeitet Ihre Zahlungsdaten in eigener Verantwortung; wir erhalten keine vollständigen Karten- oder Kontodaten, sondern nur die Information über den Zahlungsstatus. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.
            </p>
          </>
        )}

        <h2>Speicherdauer</h2>
        <p>
          Anfragen, aus denen kein Auftrag entsteht, löschen wir spätestens 24 Monate nach dem letzten Kontakt. Daten zu erteilten Aufträgen bewahren wir so lange auf, wie es handels- und steuerrechtliche Aufbewahrungspflichten verlangen (bis zu 10 Jahre für Rechnungen und Buchungsbelege).
        </p>

        <h2>Ihre Rechte</h2>
        <ul>
          <li>Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO)</li>
          <li>Berichtigung (Art. 16 DSGVO) und Löschung (Art. 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO) und Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerspruch gegen die Verarbeitung auf Grundlage berechtigter Interessen (Art. 21 DSGVO)</li>
          <li>Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)</li>
        </ul>
        <p>Wenden Sie sich dazu einfach an die oben genannten Kontaktdaten.</p>
        <p>Sie haben außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, zum Beispiel beim {PROVIDERS.supervisoryAuthority}.</p>
      </div>
    </div>
  );
}
