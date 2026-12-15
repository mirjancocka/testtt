import Image from "next/image";
import Link from "next/link";
import { breadcrumbJsonLd } from "@/lib/seo";
import { OCCASION_SERVICES, SERVICES, TOWNS, getOccasionService, getTown, servicePath, shortTown, type OccasionService, type Service, type Town } from "@/lib/services";
import { siteUrl } from "@/lib/format";
import type { Faq } from "@/lib/content";
import { IconArrow, IconTruck } from "./icons";
import { JsonLd } from "./json-ld";
import { QuickFacts } from "./quick-facts";
import { Checklist, CtaBand, FaqList, PageHero, faqJsonLd } from "./sections";
import { Comparison, FactStrip, Promises, Reviews, Scope, ServiceHero, Steps } from "./service-sections";

function anfrageHref(s: Service, t?: Town) {
  const qs = new URLSearchParams();
  if (s.format) qs.set("art", s.format);
  if (t && t.postalCodes.length === 1) qs.set("plz", t.postalCodes[0]);
  const q = qs.toString();
  return q ? `/anfrage?${q}` : "/anfrage";
}

function serviceJsonLd(s: Service, areas: string[], path: string) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    serviceType: s.name,
    url: `${base}${path}`,
    provider: { "@id": `${base}/#business` },
    areaServed: areas.map((name) => ({ "@type": "Place", name })),
  };
}

function Ideas({ s }: { s: Service }) {
  return (
    <div className="mt-10 grid gap-5 md:grid-cols-3">
      {s.ideas.map((i) => (
        <div key={i.title} className="overflow-hidden rounded-[var(--radius-card)] bg-cream ring-1 ring-sand">
          {i.image && (
            <Image src={i.image.src} alt={i.image.alt} placeholder="blur" sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/2] w-full object-cover" style={{ objectPosition: i.image.position }} />
          )}
          <div className="p-7">
            <h3 className="text-2xl">{i.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">{i.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function LinkPills({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 font-medium hover:border-terracotta hover:text-terracotta">
            {l.label} <span aria-hidden="true" className="text-terracotta">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** /fingerfood-catering etc. */
export function ServiceHub({ s }: { s: Service }) {
  const path = servicePath(s);
  return (
    <>
      <ServiceHero
        eyebrow={s.eyebrow}
        title={s.title}
        intro={s.intro}
        image={s.image}
        primary={{ href: anfrageHref(s), label: "Angebot konfigurieren" }}
        secondary={{ href: "/menues", label: "Menüs ansehen" }}
      />
      <FactStrip areaCount={TOWNS.length} />
      <QuickFacts topic={s.name} categories={s.format ? [s.format] : undefined} />

      <section className="container-page mt-20 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">Das gehört dazu</p>
          <h2 className="mt-2 text-3xl md:text-4xl">{s.name} von Al Sole</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-ink-soft">
            Alles aus unserer Küche in Wedel – frisch zubereitet und geliefert in Wedel, ganz Hamburg und den Kreis Pinneberg.
          </p>
        </div>
        <Checklist items={s.included} />
      </section>

      <section className="mt-20 bg-linen/70 py-20">
        <div className="container-page">
          <p className="eyebrow">Aus unserer Küche</p>
          <h2 className="mt-2 text-3xl md:text-4xl">So kann es aussehen</h2>
          <Ideas s={s} />
        </div>
      </section>

      <Promises />
      <Comparison />
      <Steps href={anfrageHref(s)} />
      <Scope />
      <Reviews />

      <section className="container-page mt-20">
        <p className="eyebrow">Passende Anlässe</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Wofür sich {s.name} eignet</h2>
        <div className="mt-8"><LinkPills links={s.goodFor} /></div>
      </section>

      <section className="container-page mt-20" aria-labelledby="orte">
        <p className="eyebrow">Liefergebiet</p>
        <h2 id="orte" className="mt-2 text-3xl md:text-4xl">{s.name} in Ihrer Nähe</h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOWNS.map((t) => (
            <li key={t.slug}>
              <Link href={servicePath(s, t)} className="flex items-center gap-3 rounded-2xl border border-sand bg-white p-4 font-medium hover:border-terracotta">
                <IconTruck className="h-6 w-6 shrink-0 text-terracotta" />
                <span>{s.name} <span translate="no" className="notranslate">{shortTown(t)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-20">
        <h2 className="text-3xl md:text-4xl">Fragen zum {s.name}</h2>
        <div className="mt-8"><FaqList items={s.faqs} /></div>
      </section>

      <OtherServices current={s} />

      <CtaBand title="Stellen Sie Ihr Catering zusammen." text="Anlass, Essen, Termin und Service anklicken – wir melden uns mit einem unverbindlichen Angebot." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: s.name, path }])} />
      <JsonLd data={serviceJsonLd(s, TOWNS.map((t) => t.name), path)} />
      <JsonLd data={faqJsonLd(s.faqs)} />
    </>
  );
}

function OtherServices({ current, town }: { current: Service; town?: Town }) {
  const others = SERVICES.filter((x) => x.slug !== current.slug);
  return (
    <section className="container-page mt-20">
      <p className="eyebrow">Weitere Kulinarik</p>
      <h2 className="mt-2 text-3xl md:text-4xl">{town ? <>Mehr Catering in <span translate="no" className="notranslate">{shortTown(town)}</span></> : "Unsere weiteren Catering-Arten"}</h2>
      <ul className="mt-8 grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {others.map((o) => (
          <li key={o.slug}>
            <Link href={servicePath(o, town)} className="group block overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-sand hover:ring-terracotta">
              <Image src={o.image.src} alt={o.image.alt} placeholder="blur" sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-[4/3] w-full object-cover" style={{ objectPosition: o.image.position }} />
              <span className="block p-4 font-semibold group-hover:text-terracotta">
                {o.name}
                {town && <> <span translate="no" className="notranslate">{shortTown(town)}</span></>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function townFaqs(s: Service, t: Town): Faq[] {
  const where = shortTown(t);
  return [
    {
      q: `Liefern Sie ${s.name} nach ${where}?`,
      a: `Ja. ${t.name} (PLZ ${t.postalCodes.join(", ")}) gehört zu unserem regelmäßigen Liefergebiet. Wir kochen in Wedel und bringen alles frisch zu Ihnen.`,
    },
    {
      q: `Wie früh sollte ich ${s.name} in ${where} anfragen?`,
      a: "Je früher, desto besser – besonders an Wochenenden im Sommer und in der Vorweihnachtszeit. Für kleinere Bestellungen genügen oft wenige Tage; fragen Sie auch kurzfristig an.",
    },
    ...s.faqs.slice(0, 2),
  ];
}

/** /fingerfood-catering/blankenese etc. */
export function ServiceTownPage({ s, t }: { s: Service; t: Town }) {
  const path = servicePath(s, t);
  const where = shortTown(t);
  const faqs = townFaqs(s, t);
  const nearby = t.nearby.map(getTown).filter((x): x is Town => Boolean(x));
  return (
    <>
      <ServiceHero
        eyebrow={`${s.navLabel} · ${where}`}
        title={`${s.name} in ${where}`}
        intro={`${s.name} in ${t.name}: ${s.pitch} ${t.settings} – wir liefern aus unserer Küche in Wedel direkt zu Ihnen.`}
        image={s.image}
        primary={{ href: anfrageHref(s, t), label: `Angebot für ${where} anfragen` }}
        secondary={{ href: servicePath(s), label: `Mehr zu ${s.navLabel}` }}
      />
      <FactStrip areaCount={TOWNS.length} />

      <section className="container-page mt-20 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">Catering vor Ort</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Für Ihre Feier in <span translate="no" className="notranslate">{where}</span></h2>
          <p className="mt-4 leading-relaxed text-ink-soft">{t.about}</p>
          <div className="mt-6 flex gap-3 rounded-2xl border border-sand bg-white p-5">
            <IconTruck className="mt-0.5 h-6 w-6 shrink-0 text-terracotta" />
            <p>
              <strong>Im Liefergebiet:</strong> <span translate="no" className="notranslate">{t.name}</span>, PLZ {t.postalCodes.join(", ")}.
              <span className="block text-sm text-ink-soft">Lieferung, Aufbau oder Service – Sie wählen es in der Anfrage mit einem Klick.</span>
            </p>
          </div>
        </div>
        <div>
          <h3 className="text-xl font-semibold">Das gehört zu unserem {s.name}</h3>
          <div className="mt-5"><Checklist items={s.included} /></div>
        </div>
      </section>

      <section className="mt-20 bg-linen/70 py-20">
        <div className="container-page">
          <p className="eyebrow">Aus unserer Küche</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Beispiele für <span translate="no" className="notranslate">{where}</span></h2>
          <Ideas s={s} />
        </div>
      </section>

      <Promises />
      <Comparison />
      <Steps href={anfrageHref(s, t)} />
      <Scope />
      <Reviews />

      <section className="container-page mt-20">
        <p className="eyebrow">Anlässe</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Passende Anlässe für Ihre Feier</h2>
        <div className="mt-8">
          <LinkPills
            links={s.goodFor.map((g) =>
              getOccasionService(g.href.slice(1)) ? { href: `${g.href}/${t.slug}`, label: `${g.label} in ${where}` } : g,
            )}
          />
        </div>
      </section>

      <section className="container-page mt-20">
        <h2 className="text-3xl md:text-4xl">{s.name} <span translate="no" className="notranslate">{where}</span> – häufige Fragen</h2>
        <div className="mt-8"><FaqList items={faqs} /></div>
      </section>

      <OtherServices current={s} town={t} />

      {nearby.length > 0 && (
        <section className="container-page mt-20">
          <p className="eyebrow">In der Nähe</p>
          <h2 className="mt-2 text-3xl md:text-4xl">{s.name} in Nachbarorten</h2>
          <div className="mt-8">
            <LinkPills links={nearby.map((n) => ({ href: servicePath(s, n), label: `${s.name} ${shortTown(n)}` }))} />
          </div>
          <p className="mt-6">
            <Link href={`/liefergebiet/${t.slug}`} className="font-semibold text-terracotta underline underline-offset-4">Alle Catering-Angebote für {where}</Link>
          </p>
        </section>
      )}

      <CtaBand title={`${s.name} für ${where} planen`} text="Sagen Sie uns Datum, Gästezahl und Ort – das dauert rund zwei Minuten. Sie erhalten ein unverbindliches Angebot." />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Startseite", path: "/" },
          { name: s.name, path: servicePath(s) },
          { name: where, path },
        ])}
      />
      <JsonLd data={serviceJsonLd(s, [t.name], path)} />
      <JsonLd data={faqJsonLd(faqs)} />
    </>
  );
}

/** /liefergebiet/blankenese – all services for one town */
export function TownHub({ t }: { t: Town }) {
  const where = shortTown(t);
  const nearby = t.nearby.map(getTown).filter((x): x is Town => Boolean(x));
  return (
    <>
      <PageHero eyebrow={`Liefergebiet · ${where}`} title={`Catering in ${where}`} intro={`${t.about} ${t.settings} – wir bringen mediterrane Küche zu Ihrer Feier.`}>
        <Link href={t.postalCodes.length === 1 ? `/anfrage?plz=${t.postalCodes[0]}` : "/anfrage"} className="btn btn-primary">Angebot anfragen <IconArrow /></Link>
        <Link href="/liefergebiet" className="btn btn-secondary">Ganzes Liefergebiet</Link>
      </PageHero>
      <section className="container-page mt-16">
        <h2 className="text-3xl md:text-4xl">Unsere Kulinarik für <span translate="no" className="notranslate">{where}</span></h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <li key={s.slug}>
              <Link href={servicePath(s, t)} className="group block h-full overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-sand hover:ring-terracotta">
                <Image src={s.image.src} alt={s.image.alt} placeholder="blur" sizes="(min-width: 1024px) 33vw, 100vw" className="aspect-[3/2] w-full object-cover" style={{ objectPosition: s.image.position }} />
                <span className="block p-6">
                  <span className="block text-2xl font-display group-hover:text-terracotta">{s.name} <span translate="no" className="notranslate">{where}</span></span>
                  <span className="mt-2 block leading-relaxed text-ink-soft">{s.pitch}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-ink-soft">PLZ {t.postalCodes.join(", ")} · regelmäßiges Liefergebiet</p>
      </section>
      <section className="container-page mt-16">
        <h2 className="text-3xl md:text-4xl">Catering nach Anlass in <span translate="no" className="notranslate">{where}</span></h2>
        <div className="mt-8">
          <LinkPills links={OCCASION_SERVICES.map((o) => ({ href: `/${o.slug}/${t.slug}`, label: `${o.name} ${where}` }))} />
        </div>
      </section>
      {nearby.length > 0 && (
        <section className="container-page mt-16">
          <h2 className="text-2xl md:text-3xl">Catering in der Nachbarschaft</h2>
          <div className="mt-6"><LinkPills links={nearby.map((n) => ({ href: `/liefergebiet/${n.slug}`, label: `Catering ${shortTown(n)}` }))} /></div>
        </section>
      )}
      <CtaBand title={`Ihre Feier in ${where}?`} text="Anlass, Essen, Termin und Service anklicken – unverbindlich und in rund zwei Minuten." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Liefergebiet", path: "/liefergebiet" }, { name: where, path: `/liefergebiet/${t.slug}` }])} />
    </>
  );
}

/** /hochzeitscatering/blankenese etc. – occasion pages per town */
export function OccasionTownPage({ o, t }: { o: OccasionService; t: Town }) {
  const path = `/${o.slug}/${t.slug}`;
  const where = shortTown(t);
  const href = `/anfrage?anlass=${o.anlass}${t.postalCodes.length === 1 ? `&plz=${t.postalCodes[0]}` : ""}`;
  const faqs: Faq[] = [
    {
      q: `Bieten Sie ${o.name} in ${where} an?`,
      a: `Ja. ${t.name} (PLZ ${t.postalCodes.join(", ")}) gehört zu unserem regelmäßigen Liefergebiet. Wir kochen in Wedel und bringen alles frisch zu Ihnen.`,
    },
    ...o.faqs,
  ];
  const nearby = t.nearby.map(getTown).filter((x): x is Town => Boolean(x));
  const services = o.services.map((slug) => SERVICES.find((x) => x.slug === slug)).filter((x): x is Service => Boolean(x));
  return (
    <>
      <ServiceHero
        eyebrow={`Catering · ${o.navLabel} · ${where}`}
        title={`${o.name} in ${where}`}
        intro={`${o.name} in ${t.name}: ${o.pitch} ${t.settings} – wir kommen aus Wedel direkt zu Ihnen.`}
        image={o.image}
        primary={{ href, label: `Angebot für ${where} anfragen` }}
        secondary={{ href: `/${o.slug}`, label: `Mehr zu ${o.navLabel}` }}
      />
      <FactStrip areaCount={TOWNS.length} />

      <section className="container-page mt-20 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">Catering vor Ort</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Ihre Feier in <span translate="no" className="notranslate">{where}</span></h2>
          <p className="mt-4 leading-relaxed text-ink-soft">{t.about}</p>
          <div className="mt-6 flex gap-3 rounded-2xl border border-sand bg-white p-5">
            <IconTruck className="mt-0.5 h-6 w-6 shrink-0 text-terracotta" />
            <p>
              <strong>Im Liefergebiet:</strong> <span translate="no" className="notranslate">{t.name}</span>, PLZ {t.postalCodes.join(", ")}.
              <span className="block text-sm text-ink-soft">Lieferung, Aufbau oder Service – Sie wählen es in der Anfrage mit einem Klick.</span>
            </p>
          </div>
        </div>
        <div>
          <h3 className="text-xl font-semibold">Das übernehmen wir</h3>
          <div className="mt-5"><Checklist items={o.included} /></div>
        </div>
      </section>

      <section className="mt-20 bg-linen/70 py-20">
        <div className="container-page">
          <p className="eyebrow">So kann es aussehen</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Ideen für Ihre Feier in <span translate="no" className="notranslate">{where}</span></h2>
          <Ideas s={{ ideas: o.ideas } as Service} />
        </div>
      </section>

      <section className="container-page mt-20">
        <p className="eyebrow">Passende Kulinarik</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Was wir dafür kochen</h2>
        <div className="mt-8">
          <LinkPills links={services.map((x) => ({ href: servicePath(x, t), label: `${x.name} ${where}` }))} />
        </div>
      </section>

      <Promises />
      <Comparison />
      <Steps href={href} />
      <Scope />
      <Reviews />

      <section className="container-page mt-20">
        <h2 className="text-3xl md:text-4xl">{o.name} <span translate="no" className="notranslate">{where}</span> – häufige Fragen</h2>
        <div className="mt-8"><FaqList items={faqs} /></div>
      </section>

      <section className="container-page mt-20">
        <p className="eyebrow">Weitere Anlässe</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Mehr Catering in <span translate="no" className="notranslate">{where}</span></h2>
        <div className="mt-8">
          <LinkPills links={OCCASION_SERVICES.filter((x) => x.slug !== o.slug).map((x) => ({ href: `/${x.slug}/${t.slug}`, label: `${x.name} ${where}` }))} />
        </div>
        {nearby.length > 0 && (
          <>
            <h3 className="mt-12 text-2xl">{o.name} in Nachbarorten</h3>
            <div className="mt-6">
              <LinkPills links={nearby.map((n) => ({ href: `/${o.slug}/${n.slug}`, label: `${o.name} ${shortTown(n)}` }))} />
            </div>
          </>
        )}
      </section>

      <CtaBand title={`${o.name} für ${where} planen`} text="Sagen Sie uns Datum, Gästezahl und Ort – das dauert rund zwei Minuten. Sie erhalten ein unverbindliches Angebot." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: o.name, path: `/${o.slug}` }, { name: where, path }])} />
      <JsonLd data={serviceJsonLd({ name: o.name } as Service, [t.name], path)} />
      <JsonLd data={faqJsonLd(faqs)} />
    </>
  );
}

/** Town links for the bottom of an occasion page. */
export function OccasionTownLinks({ slug }: { slug: string }) {
  const o = getOccasionService(slug);
  if (!o) return null;
  return (
    <section className="container-page mt-20" aria-labelledby="occ-orte">
      <p className="eyebrow">Liefergebiet</p>
      <h2 id="occ-orte" className="mt-2 text-3xl md:text-4xl">{o.name} in Ihrer Nähe</h2>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOWNS.map((t) => (
          <li key={t.slug}>
            <Link href={`/${o.slug}/${t.slug}`} className="flex items-center gap-3 rounded-2xl border border-sand bg-white p-4 font-medium hover:border-terracotta">
              <IconTruck className="h-6 w-6 shrink-0 text-terracotta" />
              <span>{o.name} <span translate="no" className="notranslate">{shortTown(t)}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
