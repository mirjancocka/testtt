import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { CtaBand, FaqList, PageHero, faqJsonLd } from "@/components/sections";
import { FAQS } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { PHOTOS } from "@/lib/photos";

export const metadata = pageMetadata({
  title: "Häufige Fragen zum Catering",
  description:
    "Antworten zu Vorlaufzeit, Kosten pro Person, Liefergebiet, Allergenen, Servicepersonal und Bezahlung beim Catering von Al Sole aus Wedel.",
  path: "/faq",
  image: PHOTOS.fingerfoodBuffet,
});

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Häufige Fragen"
        title="Gut zu wissen, bevor Sie anfragen"
        intro="Die wichtigsten Antworten rund um Planung, Preise und Ablauf. Ihre Frage ist nicht dabei? Schreiben Sie uns."
      />
      <div className="container-page mt-16 max-w-4xl">
        <FaqList items={FAQS} />
        <p className="mt-10 text-ink-soft">
          Preise pro Person und Rechenbeispiele: <Link href="/catering-kosten" className="font-semibold text-terracotta underline underline-offset-4">Catering Kosten</Link>.
          <br />
          Noch Fragen? <Link href="/kontakt" className="font-semibold text-terracotta underline underline-offset-4">Kontaktieren Sie uns</Link>.
        </p>
      </div>
      <CtaBand title="Alles klar? Dann los." text="Ihre Anfrage dauert keine drei Minuten und ist unverbindlich." />
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Häufige Fragen", path: "/faq" }])} />
    </>
  );
}
