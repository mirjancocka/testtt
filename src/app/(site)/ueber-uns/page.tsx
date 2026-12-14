import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { SunRow } from "@/components/illustrations";
import { JsonLd } from "@/components/json-ld";
import { CtaBand, PageHero, PhotoGallery } from "@/components/sections";
import { PHOTOS, ROOM_GALLERY } from "@/lib/photos";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Über uns",
  description: "Al Sole Catering aus Wedel: mediterrane Küche, persönliche Beratung und Lieferung für Feiern zwischen Elbe und Hamburg.",
  path: "/ueber-uns",
  image: PHOTOS.buffet,
});

const VALUES = [
  { title: "Persönlich statt anonym", text: "Bei uns landen Sie nicht auf einer Plattform, sondern bei den Menschen, die für Sie kochen. Wir hören zu, beraten ehrlich und sagen auch, wenn etwas nicht passt." },
  { title: "Mediterran, saisonal, frisch", text: "Al Sole heißt „in der Sonne“. Unsere Küche lebt von guten Zutaten, einfachen Rezepten und dem Gedanken, dass Essen Menschen an einen Tisch bringt." },
  { title: "Klar und verbindlich", text: "Sie bekommen ein schriftliches Angebot mit allen Positionen – Speisen, Lieferung, Service. Was dort steht, gilt." },
  { title: "Kurze Wege", text: "Wir kochen in Wedel und liefern in die Nachbarschaft: ganz Hamburg und den Kreis Pinneberg." },
];

export default function UeberUnsPage() {
  return (
    <>
      <PageHero
        eyebrow="Über uns"
        title="Mediterrane Küche aus Wedel – für Ihre Feste"
        intro="Al Sole Catering bringt die Küche des Südens an Ihren Tisch: zur Hochzeit, ins Büro oder in den Garten. Mit Sorgfalt gekocht, pünktlich geliefert und auf Wunsch von uns serviert."
        image={PHOTOS.buffet}
      />
      <section className="container-page mt-20">
        <SunRow className="h-3 w-28 text-saffron" />
        <h2 className="mt-6 max-w-2xl text-3xl md:text-4xl">Wofür wir stehen</h2>
        <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {VALUES.map((v) => (
            <div key={v.title}>
              <h3 className="text-2xl">{v.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{v.text}</p>
            </div>
          ))}
        </div>
        <Link href="/kontakt" className="mt-12 inline-flex items-center gap-2 font-semibold text-terracotta">
          Lernen Sie uns kennen <IconArrow />
        </Link>
      </section>
      <section aria-labelledby="einblicke" className="container-page mt-24">
        <p className="eyebrow">Einblicke</p>
        <h2 id="einblicke" className="mt-2 max-w-2xl text-3xl md:text-4xl">Feiern, für die wir gekocht und gedeckt haben</h2>
        <div className="mt-10">
          <PhotoGallery photos={ROOM_GALLERY} label="Fotos von eingedeckten Feiern" />
        </div>
      </section>
      <CtaBand title="Wir freuen uns auf Ihr Fest." text="Erzählen Sie uns, was Sie planen – wir melden uns mit Ideen und einem Angebot." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Über uns", path: "/ueber-uns" }])} />
    </>
  );
}
