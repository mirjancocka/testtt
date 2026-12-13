"use client";

/*
 * Cookie consent for Google Tag Manager (TDDDG § 25 / GDPR).
 * Nothing from Google is loaded until the visitor clicks "Akzeptieren".
 * "Ablehnen" is offered with the same weight; the choice can be changed
 * any time via "Cookie-Einstellungen" in the footer.
 */
import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "alsole-consent-v1";
const OPEN_EVENT = "alsole:open-consent";

type Choice = "granted" | "denied";
type DataLayerWindow = Window & { dataLayer?: unknown[] };

function loadGtm(id: string) {
  const w = window as DataLayerWindow;
  if (document.getElementById("gtm-script")) return;
  w.dataLayer = w.dataLayer || [];
  // Consent Mode v2: everything granted, because the visitor agreed
  w.dataLayer.push([
    "consent",
    "default",
    { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" },
  ]);
  w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script");
  s.id = "gtm-script";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/** Pushes a conversion-type event for GTM. Contains no personal data. */
export function trackEvent(event: string, params: Record<string, string | number | boolean | null> = {}) {
  const w = window as DataLayerWindow;
  if (!document.getElementById("gtm-script")) return;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function ConsentBanner({ gtmId }: { gtmId: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let choice: string | null = null;
    try {
      choice = localStorage.getItem(KEY);
    } catch {
      /* storage blocked: ask every visit */
    }
    if (choice === "granted") loadGtm(gtmId);
    else if (choice !== "denied") setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, [gtmId]);

  function decide(choice: Choice) {
    try {
      localStorage.setItem(KEY, choice);
    } catch {
      /* ignore */
    }
    setOpen(false);
    if (choice === "granted") loadGtm(gtmId);
    // withdrawing consent: stop tracking by reloading without GTM
    else if (document.getElementById("gtm-script")) window.location.reload();
  }

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="consent-title" aria-describedby="consent-text" className="fixed inset-x-0 bottom-0 z-[60] p-3 md:p-5">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-5 shadow-[0_20px_60px_rgba(43,33,25,0.25)] ring-1 ring-sand md:p-6">
        <h2 id="consent-title" className="font-sans text-lg font-semibold">Cookies & Statistik</h2>
        <p id="consent-text" className="mt-2 text-sm leading-relaxed text-ink-soft">
          Mit Ihrer Einwilligung nutzen wir den Google Tag Manager, um zu messen, wie Besucher unsere Website finden (z. B. über Google-Anzeigen),
          und um unsere Werbung zu verbessern. Dabei werden Cookies gesetzt und Daten an Google übertragen, auch in die USA. Ohne Einwilligung
          funktioniert die Website genauso – nur ohne diese Messung. Sie können Ihre Wahl jederzeit unter „Cookie-Einstellungen“ ändern. Mehr in der{" "}
          <Link href="/datenschutz" className="font-medium text-terracotta underline underline-offset-4">Datenschutzerklärung</Link>.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button type="button" className="btn btn-secondary w-full" onClick={() => decide("denied")}>Ablehnen</button>
          <button type="button" className="btn btn-secondary w-full" onClick={() => decide("granted")}>Akzeptieren</button>
        </div>
      </div>
    </div>
  );
}

export function ConsentSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={openConsentSettings}>
      Cookie-Einstellungen
    </button>
  );
}
