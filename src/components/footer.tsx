import Link from "next/link";
import type { Settings } from "@/lib/settings-schema";
import { telHref } from "@/lib/format";
import { OCCASION_NAV, SERVICES, TOWNS, shortTown } from "@/lib/services";
import { Wordmark } from "./logo";
import { ConsentSettingsLink } from "./consent";

const KULINARIK = [...SERVICES.map((x) => ({ href: `/${x.slug}`, label: x.navLabel })), { href: "/menues", label: "Menüs & Pakete" }, { href: "/catering-kosten", label: "Preise & Kosten" }];
const INFO = [
  { href: "/eventlocation-wedel", label: "Eventlocation" },
  { href: "/seminare-wedel", label: "Seminare & Workshops" },
  { href: "/ueber-uns", label: "Über uns" },
  { href: "/liefergebiet", label: "Liefergebiet" },
  { href: "/faq", label: "Häufige Fragen" },
  { href: "/blog", label: "Blog" },
  { href: "/kontakt", label: "Kontakt" },
];

export function Footer({ settings }: { settings: Settings }) {
  const s = settings;
  const address = [s.street, [s.postalCode, s.city].filter(Boolean).join(" ")].filter(Boolean);
  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-3">
          <Wordmark name={s.businessName} size="lg" />
          <p className="mt-4 max-w-sm text-cream/75">
            Catering mit Lieferung aus Wedel – für Hochzeiten, Firmen und Feiern in Wedel, ganz Hamburg und dem Kreis Pinneberg.
          </p>
          <address translate="no" className="notranslate mt-6 space-y-1 not-italic text-cream/85">
            {address.map((line) => (
              <div key={line}>{line}</div>
            ))}
            {s.phone && (
              <div>
                <a className="underline-offset-4 hover:underline" href={telHref(s.phone)}>Tel. {s.phone}</a>
              </div>
            )}
            {s.email && (
              <div>
                <a className="underline-offset-4 hover:underline" href={`mailto:${s.email}`}>{s.email}</a>
              </div>
            )}
          </address>
          {s.openingHours.length > 0 && (
            <div className="mt-6">
              <div className="text-sm font-semibold uppercase tracking-widest text-saffron">Erreichbarkeit</div>
              <ul className="mt-2 space-y-0.5 text-cream/85">
                {s.openingHours.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <FooterCol title="Kulinarik" links={KULINARIK} />
        <FooterCol title="Catering" links={[...OCCASION_NAV]} />
        <FooterCol title="Informationen" links={INFO} />
        <div className="md:col-span-3">
          <div className="text-sm font-semibold uppercase tracking-widest text-saffron">Ihr Event planen</div>
          <p className="mt-3 text-cream/75">Sagen Sie uns Datum, Gästezahl und Ort – Sie erhalten ein unverbindliches Angebot.</p>
          <Link href="/anfrage" className="btn btn-light mt-5">Angebot anfragen</Link>
          {s.restaurantUrl && (
            <p className="mt-6 text-cream/75">
              Besuchen Sie auch unser Restaurant:{" "}
              <a href={s.restaurantUrl} className="font-semibold text-cream underline underline-offset-4 hover:text-saffron">
                {s.restaurantUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            </p>
          )}
          {(s.instagram || s.facebook || s.googleProfileUrl) && (
            <div className="mt-4 flex flex-wrap gap-4 text-cream/85">
              {s.googleProfileUrl && <a href={s.googleProfileUrl} rel="noopener" target="_blank" className="hover:text-saffron">Google-Bewertungen</a>}
              {s.instagram && <a href={s.instagram} rel="noopener" target="_blank" className="hover:text-saffron">Instagram</a>}
              {s.facebook && <a href={s.facebook} rel="noopener" target="_blank" className="hover:text-saffron">Facebook</a>}
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-cream/15">
        <nav aria-label="Catering in Ihrer Nähe" className="container-page py-6 text-sm text-cream/70">
          <span className="font-semibold text-cream/85">Catering in: </span>
          <Link href="/catering-hamburg" className="underline-offset-4 hover:text-cream hover:underline">Hamburg</Link>{" · "}
          {TOWNS.map((t, i) => (
            <span key={t.slug}>
              {i > 0 && " · "}
              <Link href={`/liefergebiet/${t.slug}`} translate="no" className="notranslate underline-offset-4 hover:text-cream hover:underline">{shortTown(t)}</Link>
            </span>
          ))}
        </nav>
      </div>
      <div className="border-t border-cream/15">
        <div className="container-page flex flex-col gap-3 pt-6 pb-28 sm:pb-6 text-sm text-cream/65 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {s.legalName ?? s.businessName}</span>
          <nav aria-label="Rechtliches" className="flex gap-5">
            <Link href="/impressum" className="hover:text-cream">Impressum</Link>
            <Link href="/datenschutz" className="hover:text-cream">Datenschutz</Link>
            {process.env.NEXT_PUBLIC_GTM_ID && <ConsentSettingsLink className="hover:text-cream" />}
          </nav>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div className="md:col-span-2">
      <div className="text-sm font-semibold uppercase tracking-widest text-saffron">{title}</div>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-cream/85 underline-offset-4 hover:text-cream hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
