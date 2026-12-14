import { OccasionPage, type OccasionContent } from "@/components/occasion-page";
import { PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Catering für Trauerfeier & Trauerkaffee in Wedel",
  description:
    "Zurückhaltendes Catering für Trauerfeier und Trauerkaffee: Kaffee, Kuchen, belegte Happen oder ein warmes Essen – kurzfristig und einfühlsam geplant.",
  path: "/trauerfeier-catering",
  image: PHOTOS.festsaal,
});

const content: OccasionContent = {
  path: "/trauerfeier-catering",
  crumb: "Trauerfeier-Catering",
  priceCategories: ["fingerfood", "buffet"],
  occasion: "trauerfeier",
  eyebrow: "Catering · Trauerfeier",
  title: "Ein ruhiger Rahmen für das Beisammensein",
  intro:
    "Nach dem Abschied tut es gut, zusammenzukommen. Wir übernehmen das Essen für Trauerkaffee oder Trauerfeier – zurückhaltend, verlässlich und auch kurzfristig.",
  image: PHOTOS.festsaal,
  includedTitle: "Was wir für Sie übernehmen",
  included: [
    "Kaffee, Tee und Süßes für den Trauerkaffee",
    "Belegte Happen oder Fingerfood",
    "Auf Wunsch ein warmes Essen oder Buffet",
    "Kurzfristige Planung, auch innerhalb weniger Tage",
    "Lieferung ins Gemeindehaus, nach Hause oder in Ihre Location",
    "Diskreter Service auf Anfrage",
  ],
  ideas: [
    { title: "Trauerkaffee", text: "Kaffee, Tee und Süßes in ruhiger Runde.", image: PHOTOS.dessert },
    { title: "Kleine Happen", text: "Herzhaftes, das sich unkompliziert reichen lässt.", image: PHOTOS.blaetterteig },
    { title: "Gemeinsames Essen", text: "Ein Buffet oder Menü für die Familie.", image: PHOTOS.festtafel },
  ],
  planning: [
    { title: "Kurzfristig anfragen", text: "Rufen Sie uns gern an – bei Trauerfeiern sind kurze Fristen normal, und wir tun, was möglich ist." },
    { title: "Gästezahl", text: "Eine Schätzung genügt. Wir planen lieber etwas großzügiger." },
    { title: "Ort", text: "Gemeindehaus, Zuhause oder Location – wir klären Zugang und Aufbau." },
    { title: "Einfach halten", text: "Sie müssen nichts im Detail entscheiden. Wir schlagen Ihnen ein passendes Angebot vor." },
  ],
  faqs: [
    { q: "Wie kurzfristig ist ein Trauerkaffee möglich?", a: "Oft innerhalb weniger Tage. Rufen Sie uns am besten direkt an, dann klären wir die Möglichkeiten sofort." },
    { q: "Können wir den Trauerkaffee bei Ihnen abhalten?", a: "Fragen Sie gern an – wir prüfen, ob unsere Räume im Al Sole zu Ihrem Termin frei sind." },
  ],
  cta: { title: "Wir sind für Sie da.", text: "Fragen Sie unverbindlich an oder rufen Sie uns an – wir kümmern uns um das Essen." },
};

export default function Page() {
  return <OccasionPage c={content} />;
}
