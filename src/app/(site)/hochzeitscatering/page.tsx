import { OccasionPage, type OccasionContent } from "@/components/occasion-page";
import { PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Hochzeitscatering in Wedel & Hamburg",
  description:
    "Hochzeitscatering aus Wedel: Sektempfang, Buffet oder gesetztes Menü, auf Wunsch mit Servicepersonal – für Ihre Location in Hamburg, an der Elbe und im Kreis Pinneberg.",
  path: "/hochzeitscatering",
  image: PHOTOS.abendgesellschaft,
});

const content: OccasionContent = {
  path: "/hochzeitscatering",
  crumb: "Hochzeitscatering",
  priceCategories: ["menue", "buffet", "fingerfood"],
  occasion: "hochzeit",
  eyebrow: "Hochzeitscatering · Wedel, Elbe & Hamburg",
  title: "Ein Hochzeitsessen, über das noch lange gesprochen wird",
  intro:
    "Mediterrane Küche für Ihren großen Tag – vom Sektempfang über das Abendessen bis zum Mitternachtssnack. Wir stimmen das Catering auf Ihre Location, Ihren Ablauf und Ihre Gäste ab.",
  image: PHOTOS.festtafel,
  includedTitle: "Was wir für Ihre Hochzeit übernehmen",
  included: [
    "Persönliche Beratung zu Menü, Ablauf und Mengen – passend zu Ihrer Location",
    "Sektempfang mit Fingerfood, Buffet oder gesetztes Menü in mehreren Gängen",
    "Vegetarische, vegane und allergiegerechte Alternativen für einzelne Gäste",
    "Lieferung, Aufbau und auf Wunsch Servicepersonal für Buffet und Tischservice",
    "Mitternachtssnack für die, die bis zum Schluss tanzen",
    "Ein schriftliches Angebot mit allen Positionen, damit Ihr Budget planbar bleibt",
  ],
  ideas: [
    { title: "Aperitivo & Sektempfang", text: "Kleine Happen nach der Trauung, während die Fotos entstehen – im Stehen, ohne Besteck.", image: PHOTOS.lachstatar },
    { title: "Buffet Mediterraneo", text: "Antipasti, Pasta, Hauptgerichte und Dolci zum Selbstbedienen. Locker, gesellig, für jede Gästezahl.", image: PHOTOS.buffet },
    { title: "Gesetztes Menü", text: "Mehrere Gänge, am Tisch serviert. Festlich und ruhig – ideal für die Reden zwischen den Gängen.", image: PHOTOS.festsaal },
  ],
  gallery: { title: "So decken wir für Feiern ein", photos: [PHOTOS.festsaal, PHOTOS.vitello, PHOTOS.abendgesellschaft, PHOTOS.dessert, PHOTOS.blaetterteig] },
  planning: [
    { title: "Früh anfragen", text: "Samstage zwischen Mai und September sind schnell vergeben. Eine Anfrage reserviert noch nichts, gibt Ihnen aber einen Überblick." },
    { title: "Location klären", text: "Gibt es eine Küche, Strom für Warmhaltetechnik, Platz fürs Buffet? Nennen Sie uns die Location – wir klären die Details mit Ihnen." },
    { title: "Gästezahl schätzen", text: "Eine grobe Zahl genügt für das erste Angebot. Die finale Zahl geben Sie bis zu einem vereinbarten Stichtag durch." },
    { title: "Allergien sammeln", text: "Fragen Sie Unverträglichkeiten am besten schon mit der Einladung ab. So planen wir sicher für alle." },
  ],
  faqs: [
    { q: "Kochen Sie auch in unserer Hochzeitslocation?", a: "Das hängt von der Location ab. Viele Locations haben eine Küche oder einen Bereich zum Anrichten; wir besprechen vorab, was vor Ort möglich ist, und planen Lieferung und Warmhaltetechnik entsprechend." },
    { q: "Gibt es ein Probeessen?", a: "Sprechen Sie uns darauf an. Ob und in welcher Form ein Probeessen möglich ist, klären wir im Beratungsgespräch." },
    { q: "Können Kinder ein eigenes Essen bekommen?", a: "Ja, geben Sie die Zahl der Kinder in der Anfrage an. Wir berücksichtigen sie in Menü und Angebot." },
  ],
  cta: { title: "Sagen Sie uns Ihr Datum.", text: "Datum, Location und ungefähre Gästezahl genügen für ein erstes, unverbindliches Angebot." },
};

export default function Page() {
  return <OccasionPage c={content} />;
}
