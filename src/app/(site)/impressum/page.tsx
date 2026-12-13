import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMetadata({ title: "Impressum", description: "Impressum und Anbieterkennzeichnung von Al Sole Catering – Catering mit Lieferung aus Wedel bei Hamburg.", path: "/impressum" });

export default async function ImpressumPage() {
  const s = await getSettings();
  const complete = Boolean(s.legalName && s.street && s.postalCode && s.city && (s.email || s.phone));
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="text-4xl md:text-5xl">Impressum</h1>
      <div className="prose-legal mt-8">
        {!complete && (
          <p className="rounded-xl bg-linen p-4 !text-ink">
            Die Anbieterangaben werden derzeit vervollständigt. Bei Fragen nutzen Sie bitte unser <Link href="/kontakt">Kontaktformular</Link>.
          </p>
        )}
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          {s.legalName ?? s.businessName}
          {s.owner && <><br />Inhaber/in bzw. vertreten durch: {s.owner}</>}
          {s.street && <><br />{s.street}</>}
          {(s.postalCode || s.city) && <><br /><span translate="no" className="notranslate">{[s.postalCode, s.city].filter(Boolean).join(" ")}</span></>}
        </p>
        <h2>Kontakt</h2>
        <p>
          {s.phone && <>Telefon: {s.phone}<br /></>}
          {s.email && <>E-Mail: <a href={`mailto:${s.email}`}>{s.email}</a><br /></>}
          Kontaktformular: <Link href="/kontakt">alsolecatering.de/kontakt</Link>
        </p>
        {s.register && (
          <>
            <h2>Registereintrag</h2>
            <p>{s.register}</p>
          </>
        )}
        {s.vatId && (
          <>
            <h2>Umsatzsteuer-ID</h2>
            <p>Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz: {s.vatId}</p>
          </>
        )}
        {s.supervisoryAuthority && (
          <>
            <h2>Zuständige Behörde</h2>
            <p>{s.supervisoryAuthority}</p>
          </>
        )}
        <h2>Verbraucherstreitbeilegung</h2>
        <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
        <h2>Haftung für Inhalte und Links</h2>
        <p>
          Wir erstellen die Inhalte dieser Website mit Sorgfalt, übernehmen jedoch keine Gewähr für ihre Vollständigkeit und Aktualität. Für Inhalte externer Websites, auf die wir verlinken, sind deren Betreiber verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entfernen wir entsprechende Links umgehend.
        </p>
      </div>
    </div>
  );
}
