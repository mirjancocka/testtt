"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">Etwas ist schiefgelaufen</p>
      <h1 className="mt-3 text-4xl md:text-5xl">Die Seite konnte nicht geladen werden.</h1>
      <p className="mt-4 max-w-lg text-lg text-ink-soft">Bitte versuchen Sie es erneut. Wenn das Problem bleibt, melden Sie sich gern direkt bei uns.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">Erneut versuchen</button>
        <Link href="/kontakt" className="btn btn-secondary">Kontakt</Link>
      </div>
    </div>
  );
}
