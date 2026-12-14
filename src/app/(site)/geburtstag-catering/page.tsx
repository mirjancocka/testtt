import { OccasionPage, type OccasionContent } from "@/components/occasion-page";
import { PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Geburtstag-Catering Wedel & Hamburg",
  description:
    "Geburtstags-Catering aus Wedel: Fingerfood, Buffet oder Menü für runde Geburtstage und Jubiläen – zu Hause, in Ihrer Location oder bei uns im Al Sole.",
  path: "/geburtstag-catering",
  image: PHOTOS.geburtstag,
});

const content: OccasionContent = {
  path: "/geburtstag-catering",
  crumb: "Geburtstags-Catering",
  priceCategories: ["fingerfood", "buffet", "menue"],
  occasion: "geburtstag",
  eyebrow: "Catering · Geburtstag & Jubiläum",
  title: "Geburtstag feiern – wir kümmern uns ums Essen",
  intro:
    "Ob 30., 50. oder 80.: Feiern Sie mit Ihren Liebsten, während wir für Fingerfood, Buffet oder Menü sorgen – zu Hause, im Garten, in Ihrer Location oder bei uns im Al Sole.",
  image: PHOTOS.geburtstag,
  includedTitle: "So entlasten wir Sie",
  included: [
    "Fingerfood, Buffet oder Menü – passend zu Gästezahl und Stil",
    "Desserts oder Dessertbuffet als süßer Höhepunkt",
    "Getränke vom Aperitivo bis zum Kaffee",
    "Geschirr, Gläser und Tischwäsche auf Anfrage",
    "Servicepersonal, damit Sie Gastgeber sein können",
    "Rücksicht auf Allergien und Ernährungswünsche",
  ],
  ideas: [
    { title: "Festtafel", text: "Eingedeckt und dekoriert – für den runden Geburtstag.", image: PHOTOS.geburtstag },
    { title: "Fingerfood-Party", text: "Kleine Happen für den lockeren Abend mit Freunden.", image: PHOTOS.baellchen },
    { title: "Dessert", text: "Süßes im Glas als krönender Abschluss.", image: PHOTOS.dessert },
  ],
  gallery: { title: "Eindrücke von Feiern", photos: [PHOTOS.geburtstag, PHOTOS.festtafel, PHOTOS.abendgesellschaft, PHOTOS.fingerfoodBuffet, PHOTOS.dessert] },
  planning: [
    { title: "Stil festlegen", text: "Stehparty mit Fingerfood oder gesetztes Essen? Das bestimmt Menge, Equipment und Service." },
    { title: "Ort", text: "Bei Ihnen zu Hause, in einer Location oder bei uns im Al Sole – wir planen passend dazu." },
    { title: "Überraschung?", text: "Planen Sie eine Überraschungsfeier, sagen Sie uns, wen wir kontaktieren dürfen." },
    { title: "Kinder", text: "Feiern Kinder mit, stellen wir gern kindgerechte Portionen zusammen." },
  ],
  faqs: [
    { q: "Können wir den Geburtstag bei Ihnen feiern?", a: "Ja, fragen Sie in der Anfrage „Im Al Sole“ an. Wir prüfen die Verfügbarkeit für Ihren Termin." },
    { q: "Ab wie vielen Gästen liefern Sie?", a: "Fragen Sie auch für kleinere Runden an – wir sagen Ihnen, welches Format dafür passt." },
    { q: "Dürfen wir eine eigene Torte mitbringen?", a: "Sprechen Sie uns darauf an – das klären wir gern individuell." },
  ],
  cta: { title: "Feiern Sie – wir kochen.", text: "Fragen Sie Ihr Geburtstags-Catering in rund zwei Minuten an." },
};

export default function Page() {
  return <OccasionPage c={content} />;
}
