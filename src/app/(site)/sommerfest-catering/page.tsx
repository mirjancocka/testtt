import { OccasionPage, type OccasionContent } from "@/components/occasion-page";
import { PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Sommerfest-Catering Wedel & Hamburg",
  description:
    "Catering für Sommerfest und Gartenparty: Grill, mediterranes Buffet und Fingerfood – geliefert in Wedel, ganz Hamburg und den Kreis Pinneberg.",
  path: "/sommerfest-catering",
  image: PHOTOS.garnelen,
});

const content: OccasionContent = {
  path: "/sommerfest-catering",
  crumb: "Sommerfest-Catering",
  priceCategories: ["fingerfood", "buffet", "grill"],
  occasion: "firmenfeier",
  eyebrow: "Catering · Sommerfest",
  title: "Sommerfest mit Grill, Buffet und Sonne im Glas",
  intro:
    "Lange Tage, laue Abende und gutes Essen unter freiem Himmel: Wir bringen Grill, mediterranes Buffet oder Fingerfood zu Ihrem Firmen-Sommerfest oder Ihrer Gartenparty.",
  image: PHOTOS.garnelen,
  includedTitle: "Was Ihr Sommerfest braucht",
  included: [
    "Grill-Catering mit Fleisch, Fisch, Garnelen und Gemüse",
    "Mediterranes Buffet mit Salaten und Antipasti",
    "Fingerfood für Stehtische und Empfang",
    "Erfrischende Getränke und Aperitivo nach Wunsch",
    "Servicepersonal, Buffettische und Stehtische auf Anfrage",
    "Abstimmung von Aufbau, Strom und Wetter-Plan B",
  ],
  ideas: [
    { title: "Grill", text: "Garnelen, Spieße und Gemüse frisch vom Grill.", image: PHOTOS.garnelen },
    { title: "Mediterranes Buffet", text: "Antipasti, Salate und Meeresfrüchte für viele Gäste.", image: PHOTOS.buffet },
    { title: "Fingerfood", text: "Mini-Burger und Spieße für die Stehtische.", image: PHOTOS.miniBurgerBunt },
  ],
  planning: [
    { title: "Wetter einplanen", text: "Ein Zelt oder überdachter Bereich nimmt dem Regen den Schrecken." },
    { title: "Strom & Wasser", text: "Für Grill und Warmhaltetechnik klären wir vorab Anschlüsse und Stellfläche." },
    { title: "Kühlung", text: "Bei Hitze sind gekühlte Speisen und Getränke besonders wichtig – wir planen das mit ein." },
    { title: "Gästezahl", text: "Bei Firmenfesten schwankt die Zusage oft – nennen Sie uns eine Spanne." },
  ],
  faqs: [
    { q: "Grillen Sie vor Ort?", a: "Auf Wunsch ja, mit Grillmeister und Servicepersonal. Alternativ liefern wir Gegrilltes warm gehalten." },
    { q: "Was passiert bei schlechtem Wetter?", a: "Wir besprechen vorab eine Ausweichlösung – etwa ein Zelt oder einen überdachten Bereich." },
    { q: "Bieten Sie auch Getränke an?", a: "Ja, von Wasser und Softdrinks über Wein und Bier bis zum Aperitivo – schreiben Sie uns in der Anfrage einfach, was Sie brauchen." },
  ],
  cta: { title: "Sommer, Sonne, Sommerfest.", text: "Grill, Buffet oder Fingerfood anklicken – Sie erhalten ein unverbindliches Angebot." },
};

export default function Page() {
  return <OccasionPage c={content} />;
}
