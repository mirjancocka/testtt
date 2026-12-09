import Link from "next/link";
import SiteLayout from "./(site)/layout";

export default function NotFound() {
  return (
    <SiteLayout>
    <div className="container-page flex min-h-[70vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">Fehler 404</p>
      <h1 className="mt-3 text-4xl md:text-6xl">Diese Seite gibt es nicht.</h1>
      <p className="mt-4 max-w-lg text-lg text-ink-soft">Vielleicht wurde sie verschoben, oder der Link war fehlerhaft. Hier geht es weiter:</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Zur Startseite</Link>
        <Link href="/anfrage" className="btn btn-secondary">Angebot anfragen</Link>
      </div>
    </div>
    </SiteLayout>
  );
}
